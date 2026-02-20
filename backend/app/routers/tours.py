"""Tours API."""
from fastapi import APIRouter, Query, HTTPException, Request
from pydantic import BaseModel
from typing import Optional
from app.database import get_supabase

router = APIRouter()


class ReviewCreate(BaseModel):
    reviewer_name: str
    reviewer_email: str
    rating: int
    comment: Optional[str] = None


class SearchLog(BaseModel):
    visitor_uuid: Optional[str] = None
    search_query: Optional[str] = None
    destination: Optional[str] = None
    travel_date: Optional[str] = None
    guests: Optional[int] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    results_count: Optional[int] = None
    source: Optional[str] = "homepage"


@router.get("")
async def list_tours(
    destination_id: str | None = None,
    q: str | None = None,
    featured: bool | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    sort: str = "sort_order",
    limit: int = 20,
    offset: int = 0,
):
    """List tours with optional filters and text search."""
    supabase = get_supabase()
    query = supabase.table("tours").select(
        "*, destinations(name)", count="exact"
    ).eq("is_active", True)

    if destination_id:
        query = query.eq("destination_id", destination_id)
    if q:
        query = query.or_(
            f"name.ilike.%{q}%,short_description.ilike.%{q}%,location_label.ilike.%{q}%"
        )
    if featured is not None:
        query = query.eq("featured", featured)
    if min_price is not None:
        query = query.gte("price", min_price)
    if max_price is not None:
        query = query.lte("price", max_price)

    if sort == "price_asc":
        query = query.order("price", desc=False)
    elif sort == "price_desc":
        query = query.order("price", desc=True)
    elif sort == "new":
        query = query.order("created_at", desc=True)
    else:
        query = query.order("sort_order", desc=False)

    result = query.range(offset, offset + limit - 1).execute()
    return {"data": result.data, "count": result.count}


def _try_get_user_profile(request: Request) -> Optional[dict]:
    """Try to extract user profile from JWT if present. Returns None if not logged in."""
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    token = auth_header.replace("Bearer ", "")
    try:
        supabase = get_supabase()
        user_response = supabase.auth.get_user(token)
        user = user_response.user
        if not user:
            return None
        profile_result = (
            supabase.table("profiles")
            .select("id, full_name, email, phone, role")
            .eq("id", user.id)
            .maybeSingle()
            .execute()
        )
        if profile_result.data:
            return profile_result.data
        # Fallback to auth user metadata
        return {
            "id": user.id,
            "email": user.email,
            "full_name": (user.user_metadata or {}).get("full_name", ""),
            "phone": (user.user_metadata or {}).get("phone"),
        }
    except Exception:
        return None


@router.post("/search-log")
async def log_search(body: SearchLog, request: Request):
    """Log a search for analytics.

    - Always saves to search_logs (location-specific analytics).
    - If the user is logged in and has contact info (email or phone),
      also auto-creates a lead in query_forms for follow-up.
    - Deduplicates: won't create another lead if the same user searched
      for the same destination within the last 24 hours.
    """
    supabase = get_supabase()

    # Try to identify logged-in user
    user_profile = _try_get_user_profile(request)
    user_id = user_profile["id"] if user_profile else None

    # ── 1. Always save to search_logs (analytics) ──
    search_record: dict = {
        "search_type": "tour",
        "payload": {
            "search_query": body.search_query,
            "destination": body.destination,
            "travel_date": body.travel_date,
            "guests": body.guests,
            "min_price": body.min_price,
            "max_price": body.max_price,
        },
        "visitor_uuid": body.visitor_uuid,
        "search_query": body.search_query,
        "destination": body.destination,
        "travel_date": body.travel_date,
        "guests": body.guests,
        "min_price": body.min_price,
        "max_price": body.max_price,
        "results_count": body.results_count,
        "source": body.source or "homepage",
        "ip_address": request.client.host if request.client else None,
        "user_agent": request.headers.get("user-agent", "")[:500],
    }
    if user_id:
        search_record["user_id"] = user_id

    search_record = {k: v for k, v in search_record.items() if v is not None}

    lead_created = False
    lead_id = None
    search_log_id = None

    try:
        search_result = supabase.table("search_logs").insert(search_record).execute()
        search_log_id = search_result.data[0]["id"] if search_result.data else None
    except Exception:
        pass  # Don't fail the search if logging fails

    # ── 2. Auto-create lead if user has contact info ──
    if user_profile:
        email = user_profile.get("email") or ""
        phone = user_profile.get("phone") or ""
        full_name = user_profile.get("full_name") or ""

        has_contact = bool(email or phone)
        has_search_term = bool(body.destination or body.search_query)

        if has_contact and has_search_term:
            # Dedup: skip if same user + same destination in last 24h
            skip_lead = False
            try:
                from datetime import datetime, timedelta
                since_24h = (datetime.utcnow() - timedelta(hours=24)).isoformat()
                dup_query = (
                    supabase.table("query_forms")
                    .select("id")
                    .eq("user_id", user_id)
                    .eq("source_type", "search")
                    .gte("created_at", since_24h)
                )
                loc = body.destination or body.search_query
                if loc:
                    dup_query = dup_query.eq("desired_location", loc)
                dup_result = dup_query.execute()
                if dup_result.data and len(dup_result.data) > 0:
                    skip_lead = True
                    lead_id = dup_result.data[0]["id"]
            except Exception:
                pass

            if not skip_lead:
                lead_record: dict = {
                    "user_id": user_id,
                    "full_name": full_name or email.split("@")[0],
                    "email": email or "",
                    "phone": phone or "",
                    "desired_location": body.destination or body.search_query or "",
                    "date_of_journey": body.travel_date if body.travel_date else None,
                    "adults": body.guests or 1,
                    "children_above_12": 0,
                    "children_5_to_12": 0,
                    "lead_status": "new",
                    "lead_score": 10,  # Lower score for search-generated leads
                    "source_type": "search",
                }
                lead_record = {k: v for k, v in lead_record.items() if v is not None}
                try:
                    lr = supabase.table("query_forms").insert(lead_record).execute()
                    if lr.data:
                        lead_id = lr.data[0]["id"]
                        lead_created = True
                        # Link lead back to this search_log
                        if search_log_id:
                            supabase.table("search_logs").update(
                                {"lead_id": lead_id}
                            ).eq("id", search_log_id).execute()
                except Exception:
                    pass  # Best-effort; don't break the search

    return {
        "message": "Search logged",
        "lead_created": lead_created,
        "lead_id": lead_id,
    }


@router.get("/categories")
async def list_categories():
    """List tour categories - must be before /{slug} route."""
    supabase = get_supabase()
    result = (
        supabase.table("tour_categories")
        .select("*")
        .eq("is_active", True)
        .order("sort_order")
        .execute()
    )
    return {"data": result.data}


def _get_tour_id_by_slug(supabase, slug: str) -> str:
    """Helper: resolve tour slug to id."""
    result = (
        supabase.table("tours")
        .select("id")
        .eq("slug", slug)
        .eq("is_active", True)
        .single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Tour not found")
    return result.data["id"]


def _get_review_stats(supabase, tour_id: str) -> dict:
    """Compute average rating and count for a tour from approved reviews."""
    reviews_result = (
        supabase.table("reviews")
        .select("rating")
        .eq("tour_id", tour_id)
        .eq("is_approved", True)
        .execute()
    )
    ratings = [r["rating"] for r in (reviews_result.data or [])]
    if ratings:
        return {
            "review_avg": round(sum(ratings) / len(ratings), 1),
            "review_count": len(ratings),
        }
    return {"review_avg": 0, "review_count": 0}


@router.get("/{tour_slug}/cost-estimate")
async def get_tour_cost_estimate(
    tour_slug: str,
    pax: int = Query(..., ge=1, description="Number of travelers"),
    category: str = Query("Standard", description="Room category"),
    nights: int = Query(..., ge=1, description="Number of nights"),
    rooms: int = Query(1, ge=1, description="Number of rooms"),
    extra_beds: int = Query(0, ge=0, description="Extra beds"),
    children_no_bed: int = Query(0, ge=0, description="Children without bed"),
    include_transport: bool = Query(True, description="Include transport cost"),
):
    """Calculate trip cost estimate for a tour. Uses tour base price when rate cards are not available."""
    supabase = get_supabase()
    result = (
        supabase.table("tours")
        .select("id, name, slug, nights, price, destination_id")
        .eq("slug", tour_slug)
        .eq("is_active", True)
        .single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Tour not found")

    tour = result.data
    tour_nights = tour.get("nights") or nights
    base_price = float(tour.get("price") or 0)

    # Use tour base price as per-person rate for the package (rate cards can be added later)
    rate_per_pax = base_price if base_price else 5000
    accommodation_cost = rate_per_pax * pax
    transport_cost = 100 * pax if include_transport else 0
    total_cost = accommodation_cost + transport_cost
    per_person = total_cost / pax if pax > 0 else 0

    def fmt(x: float) -> str:
        return f"₹{int(x):,}"

    return {
        "tour": {
            "id": tour["id"],
            "name": tour["name"],
            "nights": tour_nights,
            "days": tour_nights + 1,
        },
        "configuration": {
            "pax": pax,
            "category": category,
            "rooms": rooms,
            "extra_beds": extra_beds,
            "children_no_bed": children_no_bed,
            "include_transport": include_transport,
        },
        "base_cost": int(accommodation_cost),
        "transport_cost": int(transport_cost),
        "total_cost": int(total_cost),
        "per_person_cost": int(per_person),
        "breakdown": {
            "accommodation": fmt(accommodation_cost),
            "transport": fmt(transport_cost) if include_transport else None,
            "total": fmt(total_cost),
            "per_person": fmt(per_person),
        },
    }


@router.get("/{tour_slug}")
async def get_tour(tour_slug: str):
    """Get tour by slug with images and review stats."""
    if tour_slug in ("categories",):
        raise HTTPException(status_code=404)
    supabase = get_supabase()
    result = (
        supabase.table("tours")
        .select("*, tour_images(*)")
        .eq("slug", tour_slug)
        .eq("is_active", True)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Tour not found")

    tour = result.data[0]

    # Attach review stats
    stats = _get_review_stats(supabase, tour["id"])
    tour["review_avg"] = stats["review_avg"]
    tour["review_count"] = stats["review_count"]

    return tour


@router.get("/{tour_slug}/reviews")
async def list_reviews(tour_slug: str):
    """List approved reviews for a tour."""
    supabase = get_supabase()
    tour_id = _get_tour_id_by_slug(supabase, tour_slug)

    result = (
        supabase.table("reviews")
        .select("id, rating, comment, reviewer_name, created_at")
        .eq("tour_id", tour_id)
        .eq("is_approved", True)
        .order("created_at", desc=True)
        .execute()
    )
    stats = _get_review_stats(supabase, tour_id)
    return {"data": result.data or [], **stats}


@router.post("/{tour_slug}/reviews")
async def create_review(tour_slug: str, body: ReviewCreate):
    """Submit a review for a tour (pending approval)."""
    supabase = get_supabase()
    tour_id = _get_tour_id_by_slug(supabase, tour_slug)

    if body.rating < 1 or body.rating > 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

    record = {
        "tour_id": tour_id,
        "reviewer_name": body.reviewer_name,
        "reviewer_email": body.reviewer_email,
        "rating": body.rating,
        "comment": body.comment,
        "is_approved": False,
    }
    result = supabase.table("reviews").insert(record).execute()
    return {"message": "Review submitted and pending approval", "id": result.data[0]["id"]}


@router.get("/{tour_slug}/related")
async def get_related_tours(tour_slug: str, limit: int = 4):
    """Get related tours from the same destination."""
    supabase = get_supabase()

    # Get the current tour's destination_id
    current = (
        supabase.table("tours")
        .select("id, destination_id")
        .eq("slug", tour_slug)
        .eq("is_active", True)
        .single()
        .execute()
    )
    if not current.data:
        raise HTTPException(status_code=404, detail="Tour not found")

    tour_id = current.data["id"]
    dest_id = current.data.get("destination_id")

    if not dest_id:
        return {"data": []}

    result = (
        supabase.table("tours")
        .select("id, name, slug, price, nights, days, image_url, featured")
        .eq("destination_id", dest_id)
        .eq("is_active", True)
        .neq("id", tour_id)
        .order("sort_order")
        .limit(limit)
        .execute()
    )
    return {"data": result.data or []}


