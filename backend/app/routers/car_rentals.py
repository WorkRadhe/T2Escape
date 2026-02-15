"""Car rentals API - for Car tab hot deals. Only featured items from DB are displayed."""
from fastapi import APIRouter, Query
from app.database import get_supabase

router = APIRouter()


@router.get("")
async def list_car_rentals(
    featured: bool = True,
    limit: int = Query(20, ge=1, le=50),
):
    """List car rentals. Only rows with featured=true are returned."""
    supabase = get_supabase()
    query = (
        supabase.table("car_rentals")
        .select("*")
        .eq("is_active", True)
        .eq("featured", featured)
        .order("sort_order")
        .limit(limit)
    )
    result = query.execute()
    return {"data": result.data or []}
