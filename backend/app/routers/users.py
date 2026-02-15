"""Authenticated user endpoints – profile, bookings, password change."""
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from app.database import get_supabase

router = APIRouter()


# ---------------------------------------------------------------------------
#  Auth dependency (any logged-in user, not just admin)
# ---------------------------------------------------------------------------

async def get_current_user(request: Request) -> dict:
    """Verify Supabase JWT and return auth user + profile."""
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")

    token = auth_header.replace("Bearer ", "")
    supabase = get_supabase()

    try:
        user_response = supabase.auth.get_user(token)
        user = user_response.user
        if not user:
            raise HTTPException(status_code=401, detail="Invalid token")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    # Fetch or auto-create profile
    profile_result = (
        supabase.table("profiles")
        .select("*")
        .eq("id", user.id)
        .maybe_single()
        .execute()
    )
    profile = profile_result.data
    if not profile:
        # Auto-create profile on first API call
        new_profile = {
            "id": user.id,
            "email": user.email,
            "full_name": user.user_metadata.get("full_name") or user.user_metadata.get("name") or "",
            "phone": user.user_metadata.get("phone") or None,
            "avatar_url": user.user_metadata.get("avatar_url") or None,
            "role": "user",
            "user_type": "normal",
        }
        ins = supabase.table("profiles").insert(new_profile).execute()
        profile = ins.data[0] if ins.data else new_profile

    return {"auth_user": user, "profile": profile, "token": token}


# ---------------------------------------------------------------------------
#  Profile
# ---------------------------------------------------------------------------

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    user_type: Optional[str] = None


@router.get("/me")
async def get_my_profile(user: dict = Depends(get_current_user)):
    """Return current user's profile."""
    return user["profile"]


@router.put("/me")
async def update_my_profile(body: ProfileUpdate, user: dict = Depends(get_current_user)):
    """Update current user's profile."""
    supabase = get_supabase()
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    updates["updated_at"] = datetime.utcnow().isoformat()

    result = (
        supabase.table("profiles")
        .update(updates)
        .eq("id", user["profile"]["id"])
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Profile not found")
    return result.data[0]


# ---------------------------------------------------------------------------
#  My Bookings
# ---------------------------------------------------------------------------

@router.get("/me/bookings")
async def get_my_bookings(
    status: Optional[str] = None,
    limit: int = 20,
    offset: int = 0,
    user: dict = Depends(get_current_user),
):
    """Return bookings for the current user."""
    supabase = get_supabase()
    uid = user["profile"]["id"]

    query = (
        supabase.table("bookings")
        .select("*, tours(name, slug, image_url, days, nights, destination_id, destinations(name))", count="exact")
        .eq("user_id", uid)
    )
    if status:
        query = query.eq("status", status)

    result = query.order("created_at", desc=True).range(offset, offset + limit - 1).execute()
    return {"data": result.data or [], "count": result.count or 0}


@router.get("/me/bookings/{booking_id}")
async def get_my_booking_detail(booking_id: str, user: dict = Depends(get_current_user)):
    """Return a single booking for the current user with hotel/transport info."""
    supabase = get_supabase()
    uid = user["profile"]["id"]

    result = (
        supabase.table("bookings")
        .select("*, tours(name, slug, image_url, days, nights)")
        .eq("id", booking_id)
        .eq("user_id", uid)
        .maybeSingle()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Booking not found")

    booking = result.data

    # Fetch hotel/transport assignments
    bh = (
        supabase.table("booking_hotels")
        .select("*, hotels(name, category, city)")
        .eq("booking_id", booking_id)
        .order("day_from")
        .execute()
    )
    bt = (
        supabase.table("booking_transport")
        .select("*, travel_partners(name, partner_type)")
        .eq("booking_id", booking_id)
        .order("day_number")
        .execute()
    )

    booking["booking_hotels"] = bh.data or []
    booking["booking_transport"] = bt.data or []
    return booking


# ---------------------------------------------------------------------------
#  Change Password
# ---------------------------------------------------------------------------

class PasswordChange(BaseModel):
    new_password: str


@router.post("/me/change-password")
async def change_password(body: PasswordChange, user: dict = Depends(get_current_user)):
    """Change the current user's password."""
    if len(body.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")

    supabase = get_supabase()
    try:
        supabase.auth.admin.update_user_by_id(
            user["profile"]["id"],
            {"password": body.new_password},
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to update password: {str(e)}")

    return {"message": "Password updated successfully"}
