"""Tab visit logging - alias for POST /api/tab-visits."""
from fastapi import APIRouter, Request
from pydantic import BaseModel
from typing import Optional
from app.routers.search_logs import create_search_log, SearchLogCreate

router = APIRouter()


class TabVisitCreate(BaseModel):
    tab: str  # tour, hotel, ticket, car
    visitor_uuid: Optional[str] = None
    user_id: Optional[str] = None
    referrer: Optional[str] = None
    page_url: Optional[str] = None
    previous_tab: Optional[str] = None
    utm_source: Optional[str] = None
    utm_medium: Optional[str] = None
    utm_campaign: Optional[str] = None


@router.post("")
async def create_tab_visit(body: TabVisitCreate, request: Request):
    """Log tab visit; writes search_logs + query_forms (lead)."""
    payload = {
        "tab": body.tab,
        "referrer": body.referrer,
        "page_url": body.page_url,
        "previous_tab": body.previous_tab,
        "utm_source": body.utm_source,
        "utm_medium": body.utm_medium,
        "utm_campaign": body.utm_campaign,
    }
    payload = {k: v for k, v in payload.items() if v is not None}
    return await create_search_log(
        SearchLogCreate(search_type="tab_visit", payload=payload, visitor_uuid=body.visitor_uuid, user_id=body.user_id),
        request,
    )
