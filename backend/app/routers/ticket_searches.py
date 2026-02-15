"""Ticket search (train/flight) - log and create lead."""
from fastapi import APIRouter, Request
from pydantic import BaseModel, Field
from typing import Optional
from app.database import get_supabase

router = APIRouter()


class TicketSearchCreate(BaseModel):
    travel_type: str  # train, flight
    trip_type: str  # one_way, round_trip
    origin: Optional[str] = None
    destination: Optional[str] = None
    departure_date: Optional[str] = None
    return_date: Optional[str] = None
    class_: Optional[str] = Field(None, alias="class")  # SL, 2A, 3A, 1A or Economy, Business
    adults: int = 1
    children: int = 0
    visitor_uuid: Optional[str] = None
    user_id: Optional[str] = None


@router.post("")
async def create_ticket_search(body: TicketSearchCreate, request: Request):
    """Insert ticket_searches, search_logs (search_type=ticket), and optional query_forms lead."""
    supabase = get_supabase()
    payload = {
        "travel_type": body.travel_type,
        "trip_type": body.trip_type,
        "origin": body.origin,
        "destination": body.destination,
        "departure_date": body.departure_date,
        "return_date": body.return_date,
        "class": body.class_,
        "adults": body.adults,
        "children": body.children,
    }
    # Resolve visitor_id
    visitor_id = None
    if body.visitor_uuid:
        v = supabase.table("visitors").select("id").eq("visitor_uuid", body.visitor_uuid).execute()
        if v.data:
            visitor_id = v.data[0]["id"]
    ts_record = {
        "visitor_id": visitor_id,
        "user_id": body.user_id,
        "travel_type": body.travel_type,
        "trip_type": body.trip_type,
        "origin": body.origin,
        "destination": body.destination,
        "departure_date": body.departure_date,
        "return_date": body.return_date,
        "class": body.class_,  # DB column is "class"
        "adults": body.adults,
        "children": body.children,
    }
    ts_result = supabase.table("ticket_searches").insert(ts_record).execute()
    ts_id = ts_result.data[0]["id"] if ts_result.data else None
    # search_logs
    log_record = {
        "search_type": "ticket",
        "payload": payload,
        "visitor_uuid": body.visitor_uuid,
        "user_id": body.user_id,
    }
    log_result = supabase.table("search_logs").insert(log_record).execute()
    log_id = log_result.data[0]["id"] if log_result.data else None
    # Optional lead
    lead_id = None
    lead_record = {
        "full_name": "Ticket search",
        "phone": "-",
        "email": "ticket@lead.local",
        "source_type": "ticket_search",
        "message": f"{body.travel_type}: {body.origin or ''} → {body.destination or ''}",
        "visitor_id": visitor_id,
        "user_id": body.user_id,
        "desired_location": body.origin or body.destination or "",
        "lead_status": "new",
    }
    qf = supabase.table("query_forms").insert(lead_record).execute()
    lead_id = qf.data[0]["id"] if qf.data else None
    if lead_id and log_id:
        supabase.table("search_logs").update({"lead_id": lead_id}).eq("id", log_id).execute()
    return {"message": "Logged", "ticket_search_id": ts_id, "search_log_id": log_id, "lead_id": lead_id}
