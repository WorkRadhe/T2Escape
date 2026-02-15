"""Search logs and tab-visit logging; creates leads for tab_visit."""
from fastapi import APIRouter, Request
from pydantic import BaseModel
from typing import Optional, Any

router = APIRouter()


class SearchLogCreate(BaseModel):
    search_type: str  # tour, hotel, ticket, car, tab_visit
    payload: Optional[dict[str, Any]] = None
    visitor_uuid: Optional[str] = None
    user_id: Optional[str] = None
    # Legacy fields for tour search
    search_query: Optional[str] = None
    destination: Optional[str] = None
    travel_date: Optional[str] = None
    guests: Optional[int] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    results_count: Optional[int] = None
    source: Optional[str] = "homepage"


@router.post("")
async def create_search_log(body: SearchLogCreate, request: Request):
    """Log a search or tab visit. For search_type=tab_visit, also create a query_forms lead."""
    from app.database import get_supabase

    supabase = get_supabase()
    payload = body.payload or {}
    if body.search_type == "tab_visit":
        payload.setdefault("tab", payload.get("tab", "unknown"))
    record = {
        "search_type": body.search_type,
        "payload": payload if payload else None,
        "visitor_uuid": body.visitor_uuid,
        "user_id": body.user_id,
        "search_query": body.search_query,
        "destination": body.destination,
        "travel_date": body.travel_date,
        "guests": body.guests,
        "min_price": body.min_price,
        "max_price": body.max_price,
        "results_count": body.results_count,
        "source": body.source or "homepage",
    }
    # Remove None values so DB defaults apply
    record = {k: v for k, v in record.items() if v is not None}
    log_result = supabase.table("search_logs").insert(record).execute()
    log_id = log_result.data[0]["id"] if log_result.data else None

    lead_id = None
    if body.search_type == "tab_visit":
        # Create a lead row so tab visit appears in leads
        tab_name = (payload.get("tab") or "unknown").capitalize()
        message = f"Tab: {tab_name}"
        visitor_id = None
        if body.visitor_uuid:
            v = supabase.table("visitors").select("id").eq("visitor_uuid", body.visitor_uuid).execute()
            if v.data:
                visitor_id = v.data[0]["id"]
        lead_record = {
            "full_name": "Tab Visit",
            "phone": "-",
            "email": "tab@lead.local",
            "source_type": "tab_visit",
            "message": message,
            "visitor_id": visitor_id,
            "user_id": body.user_id,
            "desired_location": payload.get("referrer") or payload.get("page_url") or "",
            "lead_status": "new",
        }
        qf = supabase.table("query_forms").insert(lead_record).execute()
        lead_id = qf.data[0]["id"] if qf.data else None
        if lead_id and log_id:
            supabase.table("search_logs").update({"lead_id": lead_id}).eq("id", log_id).execute()

    if body.search_type == "hot_deal_click":
        # Create a lead for hot deal click (tour name/slug in payload)
        tour_name = payload.get("tour_name") or payload.get("tour_slug") or "Tour"
        tour_slug = payload.get("tour_slug") or ""
        message = f"Hot deal clicked: {tour_name}" + (f" (/{tour_slug})" if tour_slug else "")
        visitor_id = None
        if body.visitor_uuid:
            v = supabase.table("visitors").select("id").eq("visitor_uuid", body.visitor_uuid).execute()
            if v.data:
                visitor_id = v.data[0]["id"]
        lead_record = {
            "full_name": "Hot deal click",
            "phone": "-",
            "email": "hotdeal@lead.local",
            "source_type": "hot_deal_click",
            "message": message,
            "visitor_id": visitor_id,
            "user_id": body.user_id,
            "desired_location": tour_slug or tour_name,
            "lead_status": "new",
        }
        try:
            qf = supabase.table("query_forms").insert(lead_record).execute()
            lead_id = qf.data[0]["id"] if qf.data else None
            if lead_id and log_id:
                supabase.table("search_logs").update({"lead_id": lead_id}).eq("id", log_id).execute()
        except Exception:
            pass

    return {"message": "Logged", "id": log_id, "lead_id": lead_id}


