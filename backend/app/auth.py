"""Authentication helpers for admin endpoints."""
from fastapi import HTTPException, Request
from app.database import get_supabase


async def require_admin(request: Request) -> dict:
    """FastAPI dependency: verify the caller is an admin user.

    Expects an Authorization header with a Supabase JWT.
    Looks up the user's profile and checks role == 'admin'.
    Returns the profile dict on success, raises 401/403 otherwise.
    """
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")

    token = auth_header.replace("Bearer ", "")
    supabase = get_supabase()

    # Verify token with Supabase Auth
    try:
        user_response = supabase.auth.get_user(token)
        user = user_response.user
        if not user:
            raise HTTPException(status_code=401, detail="Invalid token")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    # Check role in profiles table
    profile_result = (
        supabase.table("profiles")
        .select("id, email, full_name, role")
        .eq("id", user.id)
        .single()
        .execute()
    )
    if not profile_result.data:
        raise HTTPException(status_code=403, detail="Profile not found")

    profile = profile_result.data
    if profile.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")

    return profile
