"""Admin CRUD API - protected endpoints for managing all site content."""
import uuid
import json
from datetime import datetime
from typing import Any, Optional, List, Dict
from io import BytesIO

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from openpyxl import Workbook, load_workbook

from app.auth import require_admin
from app.database import get_supabase

router = APIRouter()


# ---------------------------------------------------------------------------
#  Pydantic models
# ---------------------------------------------------------------------------

class TourCreate(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    short_description: Optional[str] = None
    price: float
    nights: int
    days: int
    destination_id: Optional[str] = None
    category_ids: Optional[list] = []
    featured: bool = False
    image_url: Optional[str] = None
    sort_order: int = 0
    is_active: bool = True
    location_label: Optional[str] = None
    tour_type: Optional[str] = None
    group_size: Optional[str] = None
    languages: Optional[str] = None
    overview: Optional[str] = None
    google_rating: Optional[float] = None
    google_rating_count: Optional[int] = None
    highlights: Optional[list] = []
    itinerary: Optional[list] = []
    inclusions: Optional[list] = []
    exclusions: Optional[list] = []
    tour_locations: Optional[list] = []


class TourUpdate(TourCreate):
    pass


class DestinationCreate(BaseModel):
    name: str
    slug: str
    parent_id: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    sort_order: int = 0
    is_active: bool = True
    location_type: str = "region"
    code: Optional[str] = None


class DestinationUpdate(DestinationCreate):
    pass


class BlogPostCreate(BaseModel):
    title: str
    slug: str
    content: Optional[str] = None
    excerpt: Optional[str] = None
    image_url: Optional[str] = None
    published_at: Optional[str] = None
    is_active: bool = True


class BlogPostUpdate(BlogPostCreate):
    pass


class TestimonialCreate(BaseModel):
    name: str
    text: str
    avatar_url: Optional[str] = None
    rating: int = 5
    slider_images: Optional[list] = None  # Array of image URLs for carousel
    is_active: bool = True
    sort_order: int = 0


class TestimonialUpdate(TestimonialCreate):
    pass


class ReviewUpdate(BaseModel):
    is_approved: bool


class LeadStatusUpdate(BaseModel):
    lead_status: str


class SettingUpdate(BaseModel):
    value: Any


class TourImageUpdate(BaseModel):
    caption: Optional[str] = None
    sort_order: int = 0


class ExcelImportResult(BaseModel):
    created: int
    updated: int
    errors: List[Dict[str, Any]]


# -- Hotels / Travel Partners / Bookings models --

class HotelCreate(BaseModel):
    name: str
    slug: str
    category: Optional[str] = None
    destination_id: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    contact_name: Optional[str] = None
    contact_phone: Optional[str] = None
    contact_email: Optional[str] = None
    contact_whatsapp: Optional[str] = None
    room_types: Optional[list] = []
    amenities: Optional[list] = []
    price_range_min: Optional[float] = None
    price_range_max: Optional[float] = None
    commission_percent: float = 0
    notes: Optional[str] = None
    images: Optional[list] = []
    is_active: bool = True
    is_preferred: bool = False
    rating: Optional[float] = None
    fee_overrides: Optional[dict] = None  # e.g. {"GST": 12} to override global fee for this hotel


class HotelUpdate(HotelCreate):
    pass


# -- Fee types (GST, service fee, etc.) --
class FeeTypeCreate(BaseModel):
    name: str
    description: Optional[str] = None
    fee_kind: str  # percent | fixed
    value: float
    applicable_to: Optional[list] = None  # ["package","hotel","ticket","car"]
    sort_order: int = 0
    is_active: bool = True


class FeeTypeUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    fee_kind: Optional[str] = None
    value: Optional[float] = None
    applicable_to: Optional[list] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None


class TravelPartnerCreate(BaseModel):
    name: str
    partner_type: Optional[str] = None
    destination_id: Optional[str] = None
    service_areas: Optional[list] = []
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    contact_name: Optional[str] = None
    contact_phone: Optional[str] = None
    contact_email: Optional[str] = None
    contact_whatsapp: Optional[str] = None
    vehicle_types: Optional[list] = []
    services_offered: Optional[list] = []
    price_per_day: Optional[float] = None
    commission_percent: float = 0
    notes: Optional[str] = None
    documents: Optional[list] = []
    is_active: bool = True
    is_verified: bool = False
    rating: Optional[float] = None


class TravelPartnerUpdate(TravelPartnerCreate):
    pass


class TourHotelLink(BaseModel):
    hotel_id: str
    is_default: bool = False
    nights: int = 1
    notes: Optional[str] = None


class TourTransportLink(BaseModel):
    travel_partner_id: str
    service_type: Optional[str] = None
    is_default: bool = False
    notes: Optional[str] = None


class BookingCreate(BaseModel):
    tour_id: str
    user_id: Optional[str] = None
    status: str = "pending"
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    adults: int = 1
    children: int = 0
    notes: Optional[str] = None
    customer_total: Optional[float] = None
    cost_total: Optional[float] = None
    profit: Optional[float] = None
    payment_status: str = "unpaid"
    source_lead_id: Optional[str] = None


class BookingUpdate(BaseModel):
    status: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    adults: Optional[int] = None
    children: Optional[int] = None
    notes: Optional[str] = None
    customer_total: Optional[float] = None
    cost_total: Optional[float] = None
    profit: Optional[float] = None
    payment_status: Optional[str] = None


class BookingHotelCreate(BaseModel):
    hotel_id: str
    day_from: Optional[int] = None
    day_to: Optional[int] = None
    check_in: Optional[str] = None
    check_out: Optional[str] = None
    nights: int = 1
    room_type: Optional[str] = None
    cost_price: float = 0
    sell_price: float = 0
    payment_status: str = "unpaid"
    notes: Optional[str] = None


class BookingHotelUpdate(BookingHotelCreate):
    pass


class BookingTransportCreate(BaseModel):
    travel_partner_id: str
    day_number: Optional[int] = None
    service_date: Optional[str] = None
    service_type: Optional[str] = None
    vehicle_type: Optional[str] = None
    cost_price: float = 0
    sell_price: float = 0
    payment_status: str = "unpaid"
    notes: Optional[str] = None


class BookingTransportUpdate(BookingTransportCreate):
    pass


class BookingPaymentCreate(BaseModel):
    payment_type: str
    amount: float
    payment_method: Optional[str] = None
    reference_number: Optional[str] = None
    payment_date: Optional[str] = None
    booking_hotel_id: Optional[str] = None
    booking_transport_id: Optional[str] = None
    notes: Optional[str] = None


# ---------------------------------------------------------------------------
#  Dashboard
# ---------------------------------------------------------------------------

@router.get("/dashboard")
async def dashboard(admin: dict = Depends(require_admin)):
    """Aggregate stats for the admin dashboard."""
    supabase = get_supabase()

    tours = supabase.table("tours").select("id", count="exact").execute()
    active_tours = supabase.table("tours").select("id", count="exact").eq("is_active", True).execute()
    destinations = supabase.table("destinations").select("id", count="exact").execute()
    blog_posts = supabase.table("blog_posts").select("id", count="exact").execute()
    reviews_pending = (
        supabase.table("reviews").select("id", count="exact").eq("is_approved", False).execute()
    )
    reviews_approved = (
        supabase.table("reviews").select("id", count="exact").eq("is_approved", True).execute()
    )
    testimonials = supabase.table("testimonials").select("id", count="exact").execute()
    leads_new = (
        supabase.table("query_forms").select("id", count="exact").eq("lead_status", "new").execute()
    )
    leads_total = supabase.table("query_forms").select("id", count="exact").execute()
    hotels_count = supabase.table("hotels").select("id", count="exact").eq("is_active", True).execute()
    partners_count = supabase.table("travel_partners").select("id", count="exact").eq("is_active", True).execute()

    # Search analytics count (last 30 days)
    from datetime import datetime, timedelta
    since_30d = (datetime.utcnow() - timedelta(days=30)).isoformat()
    searches_count = supabase.table("search_logs").select("id", count="exact").gte("created_at", since_30d).execute()

    return {
        "tours_total": tours.count or 0,
        "tours_active": active_tours.count or 0,
        "destinations": destinations.count or 0,
        "blog_posts": blog_posts.count or 0,
        "reviews_pending": reviews_pending.count or 0,
        "reviews_approved": reviews_approved.count or 0,
        "testimonials": testimonials.count or 0,
        "leads_new": leads_new.count or 0,
        "leads_total": leads_total.count or 0,
        "hotels": hotels_count.count or 0,
        "travel_partners": partners_count.count or 0,
        "searches_30d": searches_count.count or 0,
    }


# ---------------------------------------------------------------------------
#  Tours CRUD
# ---------------------------------------------------------------------------

@router.get("/tours")
async def list_tours(
    search: Optional[str] = None,
    is_active: Optional[bool] = None,
    limit: int = 50,
    offset: int = 0,
    admin: dict = Depends(require_admin),
):
    supabase = get_supabase()
    query = supabase.table("tours").select("*, destinations(name)", count="exact")

    if is_active is not None:
        query = query.eq("is_active", is_active)
    if search:
        query = query.ilike("name", f"%{search}%")

    result = query.order("sort_order").range(offset, offset + limit - 1).execute()
    return {"data": result.data, "count": result.count}


@router.get("/tours/{tour_id}")
async def get_tour(tour_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = (
        supabase.table("tours")
        .select("*, tour_images(*), destinations(name)")
        .eq("id", tour_id)
        .single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Tour not found")
    return result.data


@router.post("/tours")
async def create_tour(body: TourCreate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = body.model_dump(exclude_none=True)
    # Convert list/dict fields to JSON
    for key in ("highlights", "itinerary", "inclusions", "exclusions", "tour_locations", "category_ids"):
        if key in record and isinstance(record[key], (list, dict)):
            record[key] = json.dumps(record[key]) if key != "category_ids" else record[key]

    result = supabase.table("tours").insert(record).execute()
    return result.data[0]


@router.put("/tours/{tour_id}")
async def update_tour(tour_id: str, body: TourUpdate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = body.model_dump(exclude_none=True)
    record["updated_at"] = datetime.utcnow().isoformat()

    result = supabase.table("tours").update(record).eq("id", tour_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Tour not found")
    return result.data[0]


@router.delete("/tours/{tour_id}")
async def delete_tour(tour_id: str, admin: dict = Depends(require_admin)):
    """Soft-delete: set is_active = false."""
    supabase = get_supabase()
    result = (
        supabase.table("tours")
        .update({"is_active": False, "updated_at": datetime.utcnow().isoformat()})
        .eq("id", tour_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Tour not found")
    return {"message": "Tour deactivated"}


# ---------------------------------------------------------------------------
#  Tour Excel template & bulk upload
# ---------------------------------------------------------------------------

TOUR_EXCEL_HEADERS = [
    "name",
    "slug",
    "price",
    "nights",
    "days",
    "destination_slug",
    "featured",
    "image_url",
    "sort_order",
    "is_active",
    "short_description",
    "overview",
    "location_label",
    "tour_type",
    "group_size",
    "languages",
    "google_rating",
    "google_rating_count",
]


@router.get("/tours/excel-template")
async def download_tour_excel_template(admin: dict = Depends(require_admin)):
    """Generate an Excel template for bulk tour upload."""
    wb = Workbook()
    ws = wb.active
    ws.title = "Tours"

    # Header row
    for col_idx, header in enumerate(TOUR_EXCEL_HEADERS, start=1):
        cell = ws.cell(row=1, column=col_idx, value=header)
        cell.font = cell.font.copy(bold=True)

    # Add an example row (optional, commented fields can be cleared by user)
    example_row = [
        "Shimla & Manali Tour Package – 5N 6D",  # name
        "shimla-manali-tour-package",  # slug
        11000,  # price
        5,  # nights
        6,  # days
        "himachal-pradesh",  # destination_slug (must match destinations.slug)
        True,  # featured
        "https://.../site-images/tours/shimla-manali/hero.jpg",  # image_url
        10,  # sort_order
        True,  # is_active
        "5 Nights 6 Days Shimla & Manali tour from Delhi",  # short_description
        "Enjoy a scenic journey through Shimla, Kufri and Manali with Solang Valley.",  # overview
        "Delhi – Shimla – Manali – Delhi",  # location_label
        "Family / Honeymoon",  # tour_type
        "2–15 people",  # group_size
        "English, Hindi",  # languages
        4.6,  # google_rating
        128,  # google_rating_count
    ]
    for col_idx, value in enumerate(example_row, start=1):
        ws.cell(row=2, column=col_idx, value=value)

    # Autosize columns
    for col in ws.columns:
        max_length = 0
        column = col[0].column_letter  # type: ignore[attr-defined]
        for cell in col:
            try:
                if cell.value:
                    max_length = max(max_length, len(str(cell.value)))
            except Exception:
                pass
        ws.column_dimensions[column].width = min(max_length + 2, 40)

    # Save to bytes buffer
    buffer = BytesIO()
    wb.save(buffer)
    buffer.seek(0)

    filename = f"tours_upload_template.xlsx"
    headers = {
        "Content-Disposition": f'attachment; filename="{filename}"'
    }
    return StreamingResponse(
        buffer,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers=headers,
    )


@router.post("/tours/upload-excel", response_model=ExcelImportResult)
async def upload_tours_from_excel(
    file: UploadFile = File(...),
    admin: dict = Depends(require_admin),
):
    """Bulk create/update tours from an uploaded Excel file.

    - Matches existing tours by slug (updates them)
    - Creates new tours when slug does not exist
    - destination_slug is used to look up destinations.slug -> destination_id
    """
    if not file.filename or not file.filename.lower().endswith((".xlsx", ".xlsm")):
        raise HTTPException(status_code=400, detail="Please upload an .xlsx Excel file.")

    supabase = get_supabase()

    try:
        wb = load_workbook(filename=BytesIO(await file.read()), data_only=True)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Could not read Excel file: {exc}") from exc

    ws = wb.active
    headers_row = [cell.value for cell in ws[1]]
    missing_headers = [h for h in TOUR_EXCEL_HEADERS if h not in headers_row]
    if missing_headers:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required columns in header row: {', '.join(missing_headers)}",
        )

    header_index = {name: headers_row.index(name) for name in TOUR_EXCEL_HEADERS}

    created = 0
    updated = 0
    errors: list[dict[str, Any]] = []

    # Cache destination_slug -> id
    dest_cache: dict[str, Optional[str]] = {}

    for row_idx in range(2, ws.max_row + 1):
        row_values = [ws.cell(row=row_idx, column=col).value for col in range(1, len(headers_row) + 1)]

        def get(col: str):
            idx = header_index[col]
            return row_values[idx] if idx < len(row_values) else None

        name = get("name")
        slug = get("slug")
        price = get("price")
        nights = get("nights")
        days = get("days")

        if not name and not slug:
            # Completely empty row – skip
            continue

        row_label = f"row {row_idx}"

        # Basic validation
        if not name or not slug or price is None or nights is None or days is None:
            errors.append(
                {
                    "row": row_idx,
                    "message": "Required fields missing (name, slug, price, nights, days).",
                }
            )
            continue

        try:
            price_val = float(price)
            nights_val = int(nights)
            days_val = int(days)
        except Exception:
            errors.append(
                {
                    "row": row_idx,
                    "message": "price must be numeric; nights and days must be integers.",
                }
            )
            continue

        dest_slug_raw = get("destination_slug")
        dest_id: Optional[str] = None
        if dest_slug_raw:
            dest_slug = str(dest_slug_raw).strip()
            if dest_slug in dest_cache:
                dest_id = dest_cache[dest_slug]
            else:
                dest_result = (
                    supabase.table("destinations")
                    .select("id")
                    .eq("slug", dest_slug)
                    .single()
                    .execute()
                )
                dest_id = dest_result.data["id"] if dest_result.data else None
                dest_cache[dest_slug] = dest_id
                if not dest_id:
                    errors.append(
                        {
                            "row": row_idx,
                            "message": f"destination_slug '{dest_slug}' not found in destinations.slug",
                        }
                    )

        featured_raw = get("featured")
        is_active_raw = get("is_active")

        def to_bool(val) -> bool:
            if isinstance(val, bool):
                return val
            if val is None:
                return False
            s = str(val).strip().lower()
            return s in {"1", "true", "yes", "y"}

        featured_val = to_bool(featured_raw)
        is_active_val = to_bool(is_active_raw) if is_active_raw is not None else True

        sort_order_raw = get("sort_order")
        sort_order_val = int(sort_order_raw) if sort_order_raw not in (None, "") else 0

        google_rating_raw = get("google_rating")
        google_rating_count_raw = get("google_rating_count")

        google_rating_val = float(google_rating_raw) if google_rating_raw not in (None, "") else None
        google_rating_count_val = (
            int(google_rating_count_raw) if google_rating_count_raw not in (None, "") else None
        )

        record: dict[str, Any] = {
            "name": str(name).strip(),
            "slug": str(slug).strip(),
            "price": price_val,
            "nights": nights_val,
            "days": days_val,
            "destination_id": dest_id,
            "featured": featured_val,
            "image_url": str(get("image_url")).strip() if get("image_url") else None,
            "sort_order": sort_order_val,
            "is_active": is_active_val,
            "short_description": str(get("short_description")).strip()
            if get("short_description")
            else None,
            "overview": str(get("overview")).strip() if get("overview") else None,
            "location_label": str(get("location_label")).strip()
            if get("location_label")
            else None,
            "tour_type": str(get("tour_type")).strip() if get("tour_type") else None,
            "group_size": str(get("group_size")).strip() if get("group_size") else None,
            "languages": str(get("languages")).strip() if get("languages") else None,
            "google_rating": google_rating_val,
            "google_rating_count": google_rating_count_val,
        }

        try:
            # Check if tour exists by slug
            existing = (
                supabase.table("tours")
                .select("id")
                .eq("slug", record["slug"])
                .single()
                .execute()
            )
            if existing.data:
                tour_id = existing.data["id"]
                record["updated_at"] = datetime.utcnow().isoformat()
                supabase.table("tours").update(record).eq("id", tour_id).execute()
                updated += 1
            else:
                supabase.table("tours").insert(record).execute()
                created += 1
        except Exception as exc:
            errors.append(
                {
                    "row": row_idx,
                    "message": f"Unexpected error while saving tour: {exc}",
                }
            )

    return ExcelImportResult(created=created, updated=updated, errors=errors)


# ---------------------------------------------------------------------------
#  Tour Images
# ---------------------------------------------------------------------------

@router.get("/tours/{tour_id}/images")
async def list_tour_images(tour_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = (
        supabase.table("tour_images")
        .select("*")
        .eq("tour_id", tour_id)
        .order("sort_order")
        .execute()
    )
    return {"data": result.data}


@router.post("/tours/{tour_id}/images")
async def upload_tour_image(
    tour_id: str,
    file: UploadFile = File(...),
    caption: str = Form(""),
    sort_order: int = Form(0),
    admin: dict = Depends(require_admin),
):
    supabase = get_supabase()

    # Get tour slug for storage path
    tour = supabase.table("tours").select("slug").eq("id", tour_id).single().execute()
    if not tour.data:
        raise HTTPException(status_code=404, detail="Tour not found")

    slug = tour.data["slug"]
    ext = file.filename.split(".")[-1] if file.filename else "jpg"
    filename = f"{uuid.uuid4().hex[:8]}.{ext}"
    storage_path = f"tours/{slug}/{filename}"

    # Upload to Supabase Storage
    file_bytes = await file.read()
    supabase.storage.from_("site-images").upload(
        storage_path,
        file_bytes,
        {"content-type": file.content_type or "image/jpeg"},
    )

    # Get public URL
    public_url = supabase.storage.from_("site-images").get_public_url(storage_path)

    # Insert into tour_images
    record = {
        "tour_id": tour_id,
        "image_url": public_url,
        "caption": caption,
        "sort_order": sort_order,
    }
    result = supabase.table("tour_images").insert(record).execute()
    return result.data[0]


@router.put("/tour-images/{image_id}")
async def update_tour_image(
    image_id: str, body: TourImageUpdate, admin: dict = Depends(require_admin)
):
    supabase = get_supabase()
    result = (
        supabase.table("tour_images")
        .update(body.model_dump())
        .eq("id", image_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Image not found")
    return result.data[0]


@router.delete("/tour-images/{image_id}")
async def delete_tour_image(image_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()

    # Get image to find storage path
    img = supabase.table("tour_images").select("image_url").eq("id", image_id).single().execute()
    if not img.data:
        raise HTTPException(status_code=404, detail="Image not found")

    # Try to delete from storage
    url = img.data["image_url"]
    try:
        path = url.split("/site-images/")[-1] if "/site-images/" in url else None
        if path:
            supabase.storage.from_("site-images").remove([path])
    except Exception:
        pass  # Storage delete is best-effort

    supabase.table("tour_images").delete().eq("id", image_id).execute()
    return {"message": "Image deleted"}


# ---------------------------------------------------------------------------
#  Generic Image Upload
# ---------------------------------------------------------------------------

@router.post("/upload")
async def upload_image(
    file: UploadFile = File(...),
    folder: str = Form("general"),
    admin: dict = Depends(require_admin),
):
    """Upload an image to Supabase Storage and return the public URL."""
    supabase = get_supabase()
    ext = file.filename.split(".")[-1] if file.filename else "jpg"
    filename = f"{uuid.uuid4().hex[:8]}.{ext}"
    storage_path = f"{folder}/{filename}"

    file_bytes = await file.read()
    supabase.storage.from_("site-images").upload(
        storage_path,
        file_bytes,
        {"content-type": file.content_type or "image/jpeg"},
    )
    public_url = supabase.storage.from_("site-images").get_public_url(storage_path)
    return {"url": public_url, "path": storage_path}


# ---------------------------------------------------------------------------
#  Destinations CRUD
# ---------------------------------------------------------------------------

@router.get("/destinations")
async def list_destinations(admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = (
        supabase.table("destinations")
        .select("*")
        .order("sort_order")
        .execute()
    )
    return {"data": result.data}


@router.post("/destinations")
async def create_destination(body: DestinationCreate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("destinations").insert(body.model_dump(exclude_none=True)).execute()
    return result.data[0]


@router.put("/destinations/{dest_id}")
async def update_destination(dest_id: str, body: DestinationUpdate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = body.model_dump(exclude_none=True)
    record["updated_at"] = datetime.utcnow().isoformat()
    result = supabase.table("destinations").update(record).eq("id", dest_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Destination not found")
    return result.data[0]


@router.delete("/destinations/{dest_id}")
async def delete_destination(dest_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = (
        supabase.table("destinations")
        .update({"is_active": False, "updated_at": datetime.utcnow().isoformat()})
        .eq("id", dest_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Destination not found")
    return {"message": "Destination deactivated"}


# ---------------------------------------------------------------------------
#  Blog Posts CRUD
# ---------------------------------------------------------------------------

@router.get("/blog")
async def list_blog_posts(
    search: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    admin: dict = Depends(require_admin),
):
    supabase = get_supabase()
    query = supabase.table("blog_posts").select("*", count="exact")
    if search:
        query = query.ilike("title", f"%{search}%")
    result = query.order("created_at", desc=True).range(offset, offset + limit - 1).execute()
    return {"data": result.data, "count": result.count}


@router.get("/blog/{post_id}")
async def get_blog_post(post_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("blog_posts").select("*").eq("id", post_id).single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Blog post not found")
    return result.data


@router.post("/blog")
async def create_blog_post(body: BlogPostCreate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("blog_posts").insert(body.model_dump(exclude_none=True)).execute()
    return result.data[0]


@router.put("/blog/{post_id}")
async def update_blog_post(post_id: str, body: BlogPostUpdate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = body.model_dump(exclude_none=True)
    record["updated_at"] = datetime.utcnow().isoformat()
    result = supabase.table("blog_posts").update(record).eq("id", post_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Blog post not found")
    return result.data[0]


@router.delete("/blog/{post_id}")
async def delete_blog_post(post_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = (
        supabase.table("blog_posts")
        .update({"is_active": False, "updated_at": datetime.utcnow().isoformat()})
        .eq("id", post_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Blog post not found")
    return {"message": "Blog post deactivated"}


# ---------------------------------------------------------------------------
#  Reviews Management
# ---------------------------------------------------------------------------

@router.get("/reviews")
async def list_reviews(
    is_approved: Optional[bool] = None,
    tour_id: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    admin: dict = Depends(require_admin),
):
    supabase = get_supabase()
    query = supabase.table("reviews").select("*, tours(name, slug)", count="exact")
    if is_approved is not None:
        query = query.eq("is_approved", is_approved)
    if tour_id:
        query = query.eq("tour_id", tour_id)
    result = query.order("created_at", desc=True).range(offset, offset + limit - 1).execute()
    return {"data": result.data, "count": result.count}


@router.put("/reviews/{review_id}")
async def update_review(review_id: str, body: ReviewUpdate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = (
        supabase.table("reviews")
        .update({"is_approved": body.is_approved})
        .eq("id", review_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Review not found")
    return result.data[0]


@router.delete("/reviews/{review_id}")
async def delete_review(review_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    supabase.table("reviews").delete().eq("id", review_id).execute()
    return {"message": "Review deleted"}


# ---------------------------------------------------------------------------
#  Testimonials CRUD
# ---------------------------------------------------------------------------

@router.get("/testimonials")
async def list_testimonials(admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("testimonials").select("*").order("sort_order").execute()
    return {"data": result.data}


@router.post("/testimonials")
async def create_testimonial(body: TestimonialCreate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    data = body.model_dump()
    data["slider_images"] = data.get("slider_images") or []
    result = supabase.table("testimonials").insert(data).execute()
    return result.data[0]


@router.put("/testimonials/{testimonial_id}")
async def update_testimonial(
    testimonial_id: str, body: TestimonialUpdate, admin: dict = Depends(require_admin)
):
    supabase = get_supabase()
    data = {k: v for k, v in body.model_dump().items() if v is not None}
    if "slider_images" in data:
        data["slider_images"] = data["slider_images"] if isinstance(data["slider_images"], list) else []
    result = (
        supabase.table("testimonials").update(data).eq("id", testimonial_id).execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    return result.data[0]


@router.delete("/testimonials/{testimonial_id}")
async def delete_testimonial(testimonial_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    supabase.table("testimonials").delete().eq("id", testimonial_id).execute()
    return {"message": "Testimonial deleted"}


# ---------------------------------------------------------------------------
#  Leads / Query Forms
# ---------------------------------------------------------------------------

@router.get("/leads")
async def list_leads(
    lead_status: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    admin: dict = Depends(require_admin),
):
    supabase = get_supabase()
    query = supabase.table("query_forms").select("*", count="exact")
    if lead_status:
        query = query.eq("lead_status", lead_status)
    if search:
        query = query.or_(f"full_name.ilike.%{search}%,email.ilike.%{search}%,phone.ilike.%{search}%")
    result = query.order("created_at", desc=True).range(offset, offset + limit - 1).execute()
    return {"data": result.data, "count": result.count}


@router.get("/leads/stats")
async def leads_stats(admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    statuses = ["new", "contacted", "qualified", "converted"]
    stats = {}
    for s in statuses:
        r = supabase.table("query_forms").select("id", count="exact").eq("lead_status", s).execute()
        stats[s] = r.count or 0
    total = supabase.table("query_forms").select("id", count="exact").execute()
    stats["total"] = total.count or 0
    return stats


@router.put("/leads/{lead_id}")
async def update_lead_status(lead_id: str, body: LeadStatusUpdate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    if body.lead_status not in ("new", "contacted", "qualified", "converted"):
        raise HTTPException(status_code=400, detail="Invalid lead status")
    result = (
        supabase.table("query_forms")
        .update({"lead_status": body.lead_status})
        .eq("id", lead_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Lead not found")
    return result.data[0]


# ---------------------------------------------------------------------------
#  Settings (wraps ConfigService)
# ---------------------------------------------------------------------------

@router.get("/settings")
async def list_settings(admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = (
        supabase.table("app_settings")
        .select("id, key, value, category, is_secret, description")
        .order("category")
        .order("key")
        .execute()
    )
    return {"data": result.data}


@router.put("/settings/{key}")
async def update_setting(key: str, body: SettingUpdate, admin: dict = Depends(require_admin)):
    from app.services.config_service import ConfigService
    ConfigService.set(key, body.value)
    return {"key": key, "value": body.value, "message": "Updated"}


# ---------------------------------------------------------------------------
#  Fee types (GST, service fee, etc. – used for package, hotel, ticket, car)
# ---------------------------------------------------------------------------

@router.get("/fee-types")
async def list_fee_types(admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("fee_types").select("*").order("sort_order").order("name").execute()
    return {"data": result.data or []}


@router.get("/fee-types/{fee_type_id}")
async def get_fee_type(fee_type_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("fee_types").select("*").eq("id", fee_type_id).single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Fee type not found")
    return result.data


@router.post("/fee-types")
async def create_fee_type(body: FeeTypeCreate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = body.model_dump(exclude_none=True)
    if record.get("applicable_to") is None:
        record["applicable_to"] = ["package", "hotel", "ticket", "car"]
    result = supabase.table("fee_types").insert(record).execute()
    return result.data[0]


@router.put("/fee-types/{fee_type_id}")
async def update_fee_type(fee_type_id: str, body: FeeTypeUpdate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = body.model_dump(exclude_none=True)
    record["updated_at"] = datetime.utcnow().isoformat()
    result = supabase.table("fee_types").update(record).eq("id", fee_type_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Fee type not found")
    return result.data[0]


@router.delete("/fee-types/{fee_type_id}")
async def delete_fee_type(fee_type_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("fee_types").delete().eq("id", fee_type_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Fee type not found")
    return {"message": "Fee type deleted"}


# ---------------------------------------------------------------------------
#  Hotels CRUD (uses existing hotels table as-is)
# ---------------------------------------------------------------------------

@router.get("/hotels")
async def list_hotels(
    search: Optional[str] = None,
    category: Optional[str] = None,
    destination_id: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    admin: dict = Depends(require_admin),
):
    supabase = get_supabase()
    query = supabase.table("hotels").select("*, destinations(name)", count="exact")
    if search:
        query = query.ilike("name", f"%{search}%")
    if category:
        query = query.eq("category", category)
    if destination_id:
        query = query.eq("destination_id", destination_id)
    result = query.order("name").range(offset, offset + limit - 1).execute()
    return {"data": result.data, "count": result.count}


@router.get("/hotels/{hotel_id}")
async def get_hotel(hotel_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("hotels").select("*, destinations(name)").eq("id", hotel_id).single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Hotel not found")
    return result.data


@router.post("/hotels")
async def create_hotel(body: HotelCreate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("hotels").insert(body.model_dump(exclude_none=True)).execute()
    return result.data[0]


@router.put("/hotels/{hotel_id}")
async def update_hotel(hotel_id: str, body: HotelUpdate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = body.model_dump(exclude_none=True)
    record["updated_at"] = datetime.utcnow().isoformat()
    result = supabase.table("hotels").update(record).eq("id", hotel_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Hotel not found")
    return result.data[0]


@router.delete("/hotels/{hotel_id}")
async def delete_hotel(hotel_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("hotels").update({"is_active": False, "updated_at": datetime.utcnow().isoformat()}).eq("id", hotel_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Hotel not found")
    return {"message": "Hotel deactivated"}


# ---------------------------------------------------------------------------
#  Travel Partners CRUD (uses existing travel_partners table as-is)
# ---------------------------------------------------------------------------

@router.get("/travel-partners")
async def list_travel_partners(
    search: Optional[str] = None,
    partner_type: Optional[str] = None,
    destination_id: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    admin: dict = Depends(require_admin),
):
    supabase = get_supabase()
    query = supabase.table("travel_partners").select("*, destinations(name)", count="exact")
    if search:
        query = query.ilike("name", f"%{search}%")
    if partner_type:
        query = query.eq("partner_type", partner_type)
    if destination_id:
        query = query.eq("destination_id", destination_id)
    result = query.order("name").range(offset, offset + limit - 1).execute()
    return {"data": result.data, "count": result.count}


@router.get("/travel-partners/{partner_id}")
async def get_travel_partner(partner_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("travel_partners").select("*, destinations(name)").eq("id", partner_id).single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Travel partner not found")
    return result.data


@router.post("/travel-partners")
async def create_travel_partner(body: TravelPartnerCreate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("travel_partners").insert(body.model_dump(exclude_none=True)).execute()
    return result.data[0]


@router.put("/travel-partners/{partner_id}")
async def update_travel_partner(partner_id: str, body: TravelPartnerUpdate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = body.model_dump(exclude_none=True)
    record["updated_at"] = datetime.utcnow().isoformat()
    result = supabase.table("travel_partners").update(record).eq("id", partner_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Travel partner not found")
    return result.data[0]


@router.delete("/travel-partners/{partner_id}")
async def delete_travel_partner(partner_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("travel_partners").update({"is_active": False, "updated_at": datetime.utcnow().isoformat()}).eq("id", partner_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Travel partner not found")
    return {"message": "Travel partner deactivated"}


# ---------------------------------------------------------------------------
#  Tour-Hotel & Tour-Transport linking (uses existing junction tables)
# ---------------------------------------------------------------------------

@router.get("/tours/{tour_id}/hotels")
async def list_tour_hotels(tour_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("tour_hotels").select("*, hotels(name, category, city)").eq("tour_id", tour_id).execute()
    return {"data": result.data}


@router.post("/tours/{tour_id}/hotels")
async def link_tour_hotel(tour_id: str, body: TourHotelLink, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = {"tour_id": tour_id, **body.model_dump()}
    result = supabase.table("tour_hotels").insert(record).execute()
    return result.data[0]


@router.delete("/tours/{tour_id}/hotels/{link_id}")
async def unlink_tour_hotel(tour_id: str, link_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    supabase.table("tour_hotels").delete().eq("id", link_id).eq("tour_id", tour_id).execute()
    return {"message": "Hotel unlinked from tour"}


@router.get("/tours/{tour_id}/transport-partners")
async def list_tour_transport_partners(tour_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("tour_travel_partners").select("*, travel_partners(name, partner_type, city)").eq("tour_id", tour_id).execute()
    return {"data": result.data}


@router.post("/tours/{tour_id}/transport-partners")
async def link_tour_transport(tour_id: str, body: TourTransportLink, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = {"tour_id": tour_id, **body.model_dump()}
    result = supabase.table("tour_travel_partners").insert(record).execute()
    return result.data[0]


@router.delete("/tours/{tour_id}/transport-partners/{link_id}")
async def unlink_tour_transport(tour_id: str, link_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    supabase.table("tour_travel_partners").delete().eq("id", link_id).eq("tour_id", tour_id).execute()
    return {"message": "Transport partner unlinked from tour"}


# ---------------------------------------------------------------------------
#  Bookings CRUD
# ---------------------------------------------------------------------------

@router.get("/bookings")
async def list_bookings(
    status: Optional[str] = None,
    payment_status: Optional[str] = None,
    tour_id: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    admin: dict = Depends(require_admin),
):
    supabase = get_supabase()
    query = supabase.table("bookings").select("*, tours(name, slug), profiles(email, full_name)", count="exact")
    if status:
        query = query.eq("status", status)
    if payment_status:
        query = query.eq("payment_status", payment_status)
    if tour_id:
        query = query.eq("tour_id", tour_id)
    result = query.order("created_at", desc=True).range(offset, offset + limit - 1).execute()

    # Enrich with partner counts for the list view
    if result.data:
        booking_ids = [b["id"] for b in result.data]
        bh = supabase.table("booking_hotels").select("booking_id, hotels(name)").in_("booking_id", booking_ids).execute()
        bt = supabase.table("booking_transport").select("booking_id, travel_partners(name)").in_("booking_id", booking_ids).execute()

        hotel_map: dict = {}
        for h in (bh.data or []):
            bid = h["booking_id"]
            hotel_map.setdefault(bid, []).append(h.get("hotels", {}).get("name", ""))

        transport_map: dict = {}
        for t in (bt.data or []):
            bid = t["booking_id"]
            transport_map.setdefault(bid, []).append(t.get("travel_partners", {}).get("name", ""))

        for b in result.data:
            bid = b["id"]
            b["hotel_names"] = hotel_map.get(bid, [])
            b["transport_names"] = transport_map.get(bid, [])
            b["hotel_count"] = len(hotel_map.get(bid, []))
            b["transport_count"] = len(transport_map.get(bid, []))

    return {"data": result.data, "count": result.count}


@router.get("/bookings/stats")
async def booking_stats(admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    total = supabase.table("bookings").select("id", count="exact").execute()
    pending = supabase.table("bookings").select("id", count="exact").eq("status", "pending").execute()
    confirmed = supabase.table("bookings").select("id", count="exact").eq("status", "confirmed").execute()
    completed = supabase.table("bookings").select("id", count="exact").eq("status", "completed").execute()
    cancelled = supabase.table("bookings").select("id", count="exact").eq("status", "cancelled").execute()

    # Revenue and cost from confirmed + completed bookings
    revenue_rows = (
        supabase.table("bookings")
        .select("customer_total, cost_total")
        .in_("status", ["confirmed", "completed"])
        .execute()
    )
    revenue_total = sum(float(r.get("customer_total") or 0) for r in (revenue_rows.data or []))
    cost_total_val = sum(float(r.get("cost_total") or 0) for r in (revenue_rows.data or []))

    # Payments received and paid
    payments = supabase.table("booking_payments").select("payment_type, amount").execute()
    received = sum(float(p["amount"]) for p in (payments.data or []) if p["payment_type"] == "customer_received")
    hotel_paid = sum(float(p["amount"]) for p in (payments.data or []) if p["payment_type"] == "hotel_paid")
    partner_paid = sum(float(p["amount"]) for p in (payments.data or []) if p["payment_type"] == "partner_paid")

    return {
        "total": total.count or 0,
        "pending": pending.count or 0,
        "confirmed": confirmed.count or 0,
        "completed": completed.count or 0,
        "cancelled": cancelled.count or 0,
        "revenue_total": revenue_total,
        "cost_total": cost_total_val,
        "profit_total": revenue_total - cost_total_val,
        "payments_received": received,
        "payments_pending_from_customers": revenue_total - received,
        "payments_to_hotels": hotel_paid,
        "payments_to_partners": partner_paid,
        "payments_pending_to_partners": cost_total_val - hotel_paid - partner_paid,
    }


@router.get("/bookings/{booking_id}")
async def get_booking(booking_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = (
        supabase.table("bookings")
        .select("*, tours(name, slug, days, nights), profiles(email, full_name, phone)")
        .eq("id", booking_id)
        .single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Booking not found")
    booking = result.data

    # Fetch nested data
    bh = supabase.table("booking_hotels").select("*, hotels(name, category, city)").eq("booking_id", booking_id).order("day_from").execute()
    bt = supabase.table("booking_transport").select("*, travel_partners(name, partner_type, city)").eq("booking_id", booking_id).order("day_number").execute()
    bp = supabase.table("booking_payments").select("*").eq("booking_id", booking_id).order("payment_date", desc=True).execute()

    booking["booking_hotels"] = bh.data or []
    booking["booking_transport"] = bt.data or []
    booking["booking_payments"] = bp.data or []
    return booking


@router.post("/bookings")
async def create_booking(body: BookingCreate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = body.model_dump(exclude_none=True)
    result = supabase.table("bookings").insert(record).execute()

    # If created from a lead, mark lead as converted
    if body.source_lead_id:
        try:
            supabase.table("query_forms").update({"lead_status": "converted"}).eq("id", body.source_lead_id).execute()
        except Exception:
            pass

    return result.data[0]


@router.put("/bookings/{booking_id}")
async def update_booking(booking_id: str, body: BookingUpdate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = {k: v for k, v in body.model_dump().items() if v is not None}
    record["updated_at"] = datetime.utcnow().isoformat()
    result = supabase.table("bookings").update(record).eq("id", booking_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Booking not found")
    return result.data[0]


@router.delete("/bookings/{booking_id}")
async def cancel_booking(booking_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("bookings").update({"status": "cancelled", "updated_at": datetime.utcnow().isoformat()}).eq("id", booking_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Booking not found")
    return {"message": "Booking cancelled"}


# ---------------------------------------------------------------------------
#  Booking Hotel Assignments
# ---------------------------------------------------------------------------

@router.post("/bookings/{booking_id}/hotels")
async def add_booking_hotel(booking_id: str, body: BookingHotelCreate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = {"booking_id": booking_id, **body.model_dump(exclude_none=True)}
    result = supabase.table("booking_hotels").insert(record).execute()
    return result.data[0]


@router.put("/booking-hotels/{assignment_id}")
async def update_booking_hotel(assignment_id: str, body: BookingHotelUpdate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("booking_hotels").update(body.model_dump(exclude_none=True)).eq("id", assignment_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return result.data[0]


@router.delete("/booking-hotels/{assignment_id}")
async def delete_booking_hotel(assignment_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    supabase.table("booking_hotels").delete().eq("id", assignment_id).execute()
    return {"message": "Hotel assignment removed"}


# ---------------------------------------------------------------------------
#  Booking Transport Assignments
# ---------------------------------------------------------------------------

@router.post("/bookings/{booking_id}/transport")
async def add_booking_transport(booking_id: str, body: BookingTransportCreate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = {"booking_id": booking_id, **body.model_dump(exclude_none=True)}
    result = supabase.table("booking_transport").insert(record).execute()
    return result.data[0]


@router.put("/booking-transport/{assignment_id}")
async def update_booking_transport(assignment_id: str, body: BookingTransportUpdate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("booking_transport").update(body.model_dump(exclude_none=True)).eq("id", assignment_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return result.data[0]


@router.delete("/booking-transport/{assignment_id}")
async def delete_booking_transport(assignment_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    supabase.table("booking_transport").delete().eq("id", assignment_id).execute()
    return {"message": "Transport assignment removed"}


# ---------------------------------------------------------------------------
#  Booking Payments
# ---------------------------------------------------------------------------

@router.get("/bookings/{booking_id}/payments")
async def list_booking_payments(booking_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    result = supabase.table("booking_payments").select("*").eq("booking_id", booking_id).order("payment_date", desc=True).execute()
    return {"data": result.data}


@router.post("/bookings/{booking_id}/payments")
async def add_booking_payment(booking_id: str, body: BookingPaymentCreate, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    record = {"booking_id": booking_id, **body.model_dump(exclude_none=True)}
    result = supabase.table("booking_payments").insert(record).execute()
    return result.data[0]


@router.delete("/booking-payments/{payment_id}")
async def delete_booking_payment(payment_id: str, admin: dict = Depends(require_admin)):
    supabase = get_supabase()
    supabase.table("booking_payments").delete().eq("id", payment_id).execute()
    return {"message": "Payment record deleted"}


# ---------------------------------------------------------------------------
#  Search Analytics
# ---------------------------------------------------------------------------

@router.get("/search-analytics")
async def search_analytics(
    days: int = 30,
    limit: int = 50,
    admin: dict = Depends(require_admin),
):
    """Return search analytics for the admin dashboard."""
    from datetime import datetime, timedelta
    supabase = get_supabase()

    since = (datetime.utcnow() - timedelta(days=days)).isoformat()

    # Recent searches
    recent = (
        supabase.table("search_logs")
        .select("*", count="exact")
        .gte("created_at", since)
        .order("created_at", desc=True)
        .limit(limit)
        .execute()
    )

    # Top destinations searched
    all_searches = (
        supabase.table("search_logs")
        .select("search_query, destination")
        .gte("created_at", since)
        .execute()
    )

    dest_counts: dict = {}
    query_counts: dict = {}
    for s in (all_searches.data or []):
        d = s.get("destination") or s.get("search_query") or ""
        if d:
            dest_counts[d] = dest_counts.get(d, 0) + 1
        q = s.get("search_query") or ""
        if q:
            query_counts[q] = query_counts.get(q, 0) + 1

    top_destinations = sorted(dest_counts.items(), key=lambda x: x[1], reverse=True)[:10]
    top_queries = sorted(query_counts.items(), key=lambda x: x[1], reverse=True)[:10]

    return {
        "total_searches": recent.count or 0,
        "recent": recent.data or [],
        "top_destinations": [{"name": n, "count": c} for n, c in top_destinations],
        "top_queries": [{"query": q, "count": c} for q, c in top_queries],
    }
