"""Destinations API."""
from fastapi import APIRouter
from app.database import get_supabase

router = APIRouter()


@router.get("/")
async def list_destinations():
    """List all active destinations."""
    supabase = get_supabase()
    result = supabase.table("destinations").select("*").eq("is_active", True).order("sort_order").execute()
    return {"data": result.data}


@router.get("/{slug}")
async def get_destination(slug: str):
    """Get destination by slug."""
    supabase = get_supabase()
    result = supabase.table("destinations").select("*").eq("slug", slug).eq("is_active", True).single().execute()
    if not result.data:
        return {"error": "Destination not found"}, 404
    return result.data
