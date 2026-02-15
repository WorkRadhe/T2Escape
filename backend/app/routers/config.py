"""Config API - public and admin; fee-types for pricing UI."""
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Any
from app.services.config_service import ConfigService
from app.services.fee_service import get_fee_types as get_fee_types_service

router = APIRouter()


@router.get("/public")
async def get_public_config():
    """Get all non-secret settings for public use."""
    return ConfigService.get_public()


@router.get("/fee-types")
async def get_fee_types(product_type: str | None = Query(None, description="Filter by product: package, hotel, ticket, car")):
    """Get active fee types for pricing table headers and breakdown. Optionally filter by product_type."""
    return {"data": get_fee_types_service(product_type)}


@router.get("/category/{category}")
async def get_category_config(category: str, include_secrets: bool = False):
    """Get settings by category (admin)."""
    return ConfigService.get_category(category, include_secrets=include_secrets)


@router.get("/key/{key}")
async def get_setting(key: str):
    """Get single setting (admin)."""
    value = ConfigService.get(key)
    if value is None:
        raise HTTPException(status_code=404, detail="Setting not found")
    return {"key": key, "value": value}


class SettingUpdate(BaseModel):
    value: Any


@router.put("/key/{key}")
async def update_setting(key: str, body: SettingUpdate):
    """Update setting (admin)."""
    ConfigService.set(key, body.value)
    return {"key": key, "value": body.value, "message": "Updated"}
