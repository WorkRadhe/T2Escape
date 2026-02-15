"""Auth-related endpoints (e.g. reset by SMS placeholder)."""
from fastapi import APIRouter
from pydantic import BaseModel
from app.services.config_service import ConfigService

router = APIRouter()


class ResetBySmsBody(BaseModel):
    phone: str


@router.post("/reset-by-sms")
async def reset_by_sms(body: ResetBySmsBody):
    """
    Placeholder endpoint for password reset via SMS.
    Behaviour is configurable from app_settings (category auth):
    - reset_by_sms_enabled: if false or missing, returns not configured.
    - reset_by_sms_webhook_url: optional URL to forward the request (not implemented in placeholder).
    """
    enabled = ConfigService.get("reset_by_sms_enabled", False)
    if isinstance(enabled, str):
        enabled = enabled.lower() in ("true", "1", "yes")
    webhook_url = ConfigService.get("reset_by_sms_webhook_url", "") or ""

    if not enabled:
        return {"ok": False, "message": "SMS reset is not configured. Enable it in Admin > Settings > Auth."}

    # Placeholder: accept phone and return success. Optionally forward to webhook_url later.
    phone = (body.phone or "").strip()
    if not phone:
        return {"ok": False, "message": "Phone number is required."}

    return {"ok": True, "message": "Request received. Configure SMS gateway in Admin > Settings for actual delivery."}
