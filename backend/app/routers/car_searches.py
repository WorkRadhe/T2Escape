"""Car rental search - log to search_logs and create lead."""
from fastapi import APIRouter, Request
from pydantic import BaseModel
from typing import Optional
from app.database import get_supabase

router = APIRouter()


class CarSearchCreate(BaseModel):
    location: Optional[str] = None
    pick_up_date: Optional[str] = None
    drop_off_date: Optional[str] = None
    vehicle_type: Optional[str] = None
    passengers: int = 1
    visitor_uuid: Optional[str] = None
    user_id: Optional[str] = None


@router.post("")
async def create_car_search(body: CarSearchCreate, request: Request):
    """Log car search to search_logs (search_type=car) and create query_forms lead."""
    supabase = get_supabase()
    payload = {
        "location": body.location,
        "pick_up_date": body.pick_up_date,
        "drop_off_date": body.drop_off_date,
        "vehicle_type": body.vehicle_type,
        "passengers": body.passengers,
    }
    visitor_id = None
    if body.visitor_uuid:
        v = supabase.table("visitors").select("id").eq("visitor_uuid", body.visitor_uuid).execute()
        if v.data:
            visitor_id = v.data[0]["id"]
    log_record = {
        "search_type": "car",
        "payload": payload,
        "visitor_uuid": body.visitor_uuid,
        "user_id": body.user_id,
    }
    log_result = supabase.table("search_logs").insert(log_record).execute()
    log_id = log_result.data[0]["id"] if log_result.data else None
    lead_id = None
    lead_record = {
        "full_name": "Car search",
        "phone": "-",
        "email": "car@lead.local",
        "source_type": "car_search",
        "message": f"Car: {body.location or 'N/A'}",
        "visitor_id": visitor_id,
        "user_id": body.user_id,
        "desired_location": body.location or "",
        "lead_status": "new",
    }
    qf = supabase.table("query_forms").insert(lead_record).execute()
    lead_id = qf.data[0]["id"] if qf.data else None
    if lead_id and log_id:
        supabase.table("search_logs").update({"lead_id": lead_id}).eq("id", log_id).execute()
    return {"message": "Logged", "search_log_id": log_id, "lead_id": lead_id}
