"""Visitor tracking API."""
from fastapi import APIRouter, Request
from pydantic import BaseModel
from typing import Optional
from app.database import get_supabase

router = APIRouter()


class VisitorEvent(BaseModel):
    visitor_uuid: str
    event_type: str  # page_view, tour_view, search
    page_url: Optional[str] = None
    tour_id: Optional[str] = None
    search_filters: Optional[dict] = None
    utm_source: Optional[str] = None
    utm_medium: Optional[str] = None
    utm_campaign: Optional[str] = None


@router.post("/event")
async def track_event(body: VisitorEvent, request: Request):
    """Track visitor event (page view, tour view, search)."""
    supabase = get_supabase()
    
    # Upsert visitor
    visitor_result = supabase.table("visitors").select("id").eq("visitor_uuid", body.visitor_uuid).execute()
    
    if visitor_result.data:
        visitor_id = visitor_result.data[0]["id"]
        from datetime import datetime
        supabase.table("visitors").update({"last_seen_at": datetime.utcnow().isoformat()}).eq("id", visitor_id).execute()
    else:
        insert = supabase.table("visitors").insert({
            "visitor_uuid": body.visitor_uuid,
            "utm_source": body.utm_source,
            "utm_medium": body.utm_medium,
            "utm_campaign": body.utm_campaign,
        }).execute()
        visitor_id = insert.data[0]["id"]
    
    # Create session event (simplified - could expand)
    # For now we just ensure visitor exists
    return {"visitor_id": visitor_id, "message": "Tracked"}
