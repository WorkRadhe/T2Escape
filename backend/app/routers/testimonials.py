"""Public testimonials API - top ratings for homepage, filterable by tab."""
from fastapi import APIRouter, Query
from app.database import get_supabase

router = APIRouter()

TAB_COLUMNS = {"tour": "tour", "hotel": "hotel", "ticket": "ticket", "car": "car"}


@router.get("/top")
async def get_top_testimonials(
    limit: int = Query(10, ge=1, le=50),
    tab: str | None = Query(None, description="Filter by tab: tour, hotel, ticket, car"),
):
    """Get top testimonials by rating. When tab is set, only testimonials with that flag true are returned."""
    supabase = get_supabase()
    query = (
        supabase.table("testimonials")
        .select("id, name, text, avatar_url, rating, slider_images, tour, hotel, ticket, car")
        .eq("is_active", True)
    )
    if tab and tab in TAB_COLUMNS:
        col = TAB_COLUMNS[tab]
        query = query.eq(col, True)
    result = query.order("rating", desc=True).order("sort_order").limit(limit).execute()
    return {"data": result.data or []}
