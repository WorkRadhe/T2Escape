"""Featured flights API - for Ticket tab. Only featured items from DB are displayed."""
from fastapi import APIRouter, Query
from app.database import get_supabase

router = APIRouter()


@router.get("")
async def list_lowest_flights(
    limit: int = Query(10, ge=1, le=50),
    featured: bool = True,
):
    """List featured flights from the table. Only rows with featured=true are returned."""
    supabase = get_supabase()
    query = (
        supabase.table("lowest_flights")
        .select("*")
        .eq("is_active", True)
        .eq("featured", featured)
        .order("sort_order")
        .order("flight_date")
        .limit(limit)
    )
    result = query.execute()
    return {"data": result.data or []}
