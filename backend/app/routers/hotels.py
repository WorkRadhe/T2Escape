"""Hotels API - search and list with fee breakdown for tabulated pricing."""
from fastapi import APIRouter, Query
from app.database import get_supabase
from app.services.fee_service import compute_fee_breakdown, get_fee_types

router = APIRouter()


@router.get("/search")
async def search_hotels(
    location: str | None = Query(None, description="City or destination name"),
    destination_id: str | None = Query(None),
    min_star: str | None = Query(None, description="Minimum star rating: 3, 4, or 5"),
    check_in: str | None = None,
    check_out: str | None = None,
    rooms: int = 1,
    adults: int = 2,
    limit: int = Query(20, ge=1, le=100, description="Max results for hot deals / carousel"),
):
    """Search hotels; returns rows with product_type, base_price, fee_breakdown, total for tabulated UI."""
    supabase = get_supabase()
    query = supabase.table("hotels").select("id, name, slug, city, category, price_range_min, price_range_max, fee_overrides, image_url").eq("is_active", True)
    if destination_id:
        query = query.eq("destination_id", destination_id)
    if location:
        query = query.or_(f"city.ilike.%{location}%,name.ilike.%{location}%")
    if min_star and min_star in ("3", "4", "5"):
        star_cats = [f"{s}-star" for s in range(int(min_star), 6)]
        query = query.in_("category", star_cats)
    query = query.limit(limit)
    result = query.execute()
    fee_types = get_fee_types("hotel")
    rows = []
    for h in result.data or []:
        base = None
        if h.get("price_range_min") is not None:
            base = float(h["price_range_min"])
        elif h.get("price_range_max") is not None:
            base = float(h["price_range_max"])
        if base is None:
            base = 0.0
        fee_breakdown, total = compute_fee_breakdown(base, "hotel", fees=fee_types)
        rows.append({
            "id": h["id"],
            "name": h.get("name"),
            "slug": h.get("slug"),
            "city": h.get("city"),
            "image_url": h.get("image_url"),
            "product_type": "hotel",
            "base_price": base,
            "fee_breakdown": fee_breakdown,
            "total": total,
        })
    return {"data": rows}
