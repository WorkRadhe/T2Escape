"""Query forms (lead capture) API."""
import logging
from fastapi import APIRouter, Request
from pydantic import BaseModel
from typing import Optional

from app.config import get_settings
from app.database import get_supabase

router = APIRouter()
logger = logging.getLogger(__name__)

CATER_SUCCESS_MESSAGE = (
    "We're here to cater and give you a customized solution. "
    "We've noted your details and will get back to you shortly."
)


class QueryFormCreate(BaseModel):
    full_name: str
    phone: str
    email: str
    desired_location: Optional[str] = None
    date_of_journey: Optional[str] = None
    duration_nights: Optional[int] = None
    adults: int = 1
    children_above_12: int = 0
    children_5_to_12: int = 0
    hotel_category: Optional[str] = None
    meal_plan: Optional[str] = None
    services_required: Optional[list] = None
    visitor_id: Optional[str] = None
    source_type: Optional[str] = None
    message: Optional[str] = None


def _email_admin(subject: str, body: str) -> None:
    """Send email to admin if ADMIN_EMAIL is set. Uses SMTP env vars if set."""
    settings = get_settings()
    if not getattr(settings, "admin_email", None):
        logger.info("Lead created (admin email not configured): %s", subject)
        return
    admin_email = settings.admin_email
    try:
        import os
        host = os.environ.get("SMTP_HOST")
        port = int(os.environ.get("SMTP_PORT", "587"))
        user = os.environ.get("SMTP_USER")
        password = os.environ.get("SMTP_PASSWORD")
        from_addr = os.environ.get("SMTP_FROM") or user or "noreply@ticket2escape.com"
        if host and user and password:
            import smtplib
            from email.mime.text import MIMEText
            from email.mime.multipart import MIMEMultipart
            msg = MIMEMultipart()
            msg["Subject"] = subject
            msg["From"] = from_addr
            msg["To"] = admin_email
            msg.attach(MIMEText(body, "plain"))
            with smtplib.SMTP(host, port) as server:
                server.starttls()
                server.login(user, password)
                server.sendmail(from_addr, [admin_email], msg.as_string())
            logger.info("Admin notified by email: %s", admin_email)
        else:
            logger.info("Lead (email not sent - no SMTP): %s | %s", subject, body[:200])
    except Exception as e:
        logger.warning("Failed to email admin: %s", e)


@router.post("/")
async def create_query_form(body: QueryFormCreate, request: Request):
    """Submit a query form (lead). Optionally set source_type and message. Emails admin on success."""
    supabase = get_supabase()

    scoring = supabase.table("lead_scoring_rules").select("points").eq("event_type", "query_submitted").eq("is_active", True).single().execute()
    lead_score = scoring.data["points"] if scoring.data else 30

    geo_country = request.headers.get("cf-ipcountry") or request.headers.get("x-country")

    record = {
        "full_name": body.full_name,
        "phone": body.phone,
        "email": body.email,
        "desired_location": body.desired_location,
        "date_of_journey": body.date_of_journey,
        "duration_nights": body.duration_nights,
        "adults": body.adults,
        "children_above_12": body.children_above_12,
        "children_5_to_12": body.children_5_to_12,
        "hotel_category": body.hotel_category,
        "meal_plan": body.meal_plan,
        "services_required": body.services_required or [],
        "visitor_id": body.visitor_id,
        "lead_score": lead_score,
        "geo_country": geo_country,
        "lead_status": "new",
    }
    if body.source_type is not None:
        record["source_type"] = body.source_type
    if body.message is not None:
        record["message"] = body.message

    result = supabase.table("query_forms").insert(record).execute()
    lead_id = result.data[0]["id"]

    # Notify admin
    subject = f"New lead: {body.full_name} ({body.email})"
    lines = [
        f"Name: {body.full_name}",
        f"Email: {body.email}",
        f"Phone: {body.phone}",
        f"Location: {body.desired_location or '-'}",
        f"Source: {body.source_type or 'enquiry'}",
        f"Message: {body.message or '-'}",
    ]
    _email_admin(subject, "\n".join(lines))

    return {"message": "Query submitted successfully", "id": lead_id, "cater_message": CATER_SUCCESS_MESSAGE}
