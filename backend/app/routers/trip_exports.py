"""
Trip Export Router - Handles PDF downloads, shares, and email sending
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query, Request
from fastapi.responses import JSONResponse
from typing import List, Optional
import uuid
import json
from datetime import datetime, timedelta

from app.database import get_supabase

router = APIRouter(prefix="/api/users/me/trip-exports", tags=["trip-exports"])


# ---------------------------------------------------------------------------
#  Auth dependency (current logged-in user)
# ---------------------------------------------------------------------------

async def get_current_user(request: Request) -> dict:
    """Verify Supabase JWT and return auth user."""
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
        return {"id": user.id, "email": user.email}
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


# Models
class TripConfig:
    def __init__(self, pax: int, category: str, rooms: int, nights: int,
                 extraBeds: int, childrenNoBed: int, includeTransport: bool):
        self.pax = pax
        self.category = category
        self.rooms = rooms
        self.nights = nights
        self.extraBeds = extraBeds
        self.childrenNoBed = childrenNoBed
        self.includeTransport = includeTransport


class TripExportRequest:
    def __init__(self, tour_id: Optional[str], destination_id: str, pax: int,
                 category: str, nights: int, rooms: int, extra_beds: int,
                 children_no_bed: int, include_transport: bool, export_type: str):
        self.tour_id = tour_id
        self.destination_id = destination_id
        self.pax = pax
        self.category = category
        self.nights = nights
        self.rooms = rooms
        self.extra_beds = extra_beds
        self.children_no_bed = children_no_bed
        self.include_transport = include_transport
        self.export_type = export_type


# POST: Create trip export
@router.post("")
async def create_trip_export(
    request: dict,
    current_user: dict = Depends(get_current_user)
):
    """
    Create a new trip export (PDF, Email, WhatsApp, Telegram, or Link)
    """
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header"
        )

    try:
        # Validate required fields
        required_fields = ["destination_id", "pax", "category", "nights", "rooms", "extra_beds", "children_no_bed", "include_transport", "export_type"]
        for field in required_fields:
            if field not in request:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Missing required field: {field}"
                )

        # Generate shared token for link type
        shared_token = str(uuid.uuid4())[:32] if request.get("export_type") in ["link", "email", "whatsapp", "telegram"] else None

        # Prepare trip config
        trip_config = {
            "pax": request["pax"],
            "category": request["category"],
            "rooms": request["rooms"],
            "nights": request["nights"],
            "extraBeds": request["extra_beds"],
            "childrenNoBed": request["children_no_bed"],
            "includeTransport": request["include_transport"]
        }

        # Insert into trip_exports
        query = """
            INSERT INTO trip_exports (user_id, export_type, tour_id, destination_id, trip_config, shared_token, shared_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            RETURNING id, shared_token, created_at
        """

        cursor = db.cursor()
        cursor.execute(query, (
            current_user["id"],
            request["export_type"],
            request.get("tour_id"),
            request["destination_id"],
            json.dumps(trip_config),
            shared_token,
            datetime.utcnow() if shared_token else None
        ))
        result = cursor.fetchone()
        db.commit()

        if not result:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create trip export"
            )

        export_id, token, created_at = result

        return JSONResponse({
            "id": str(export_id),
            "export_type": request["export_type"],
            "shared_token": token,
            "shared_url": f"https://ticket2escape.in/share/{token}" if token else None,
            "message": "Trip exported successfully"
        })

    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )


# GET: List user's trip exports
@router.get("")
async def list_trip_exports(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    export_type: Optional[str] = None,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    List all trip exports for the authenticated user
    """
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header"
        )

    try:
        cursor = db.cursor()

        # Build query
        query = "SELECT id, tour_id, destination_id, export_type, trip_config, created_at FROM trip_exports WHERE user_id = %s"
        params = [current_user["id"]]

        if export_type:
            query += " AND export_type = %s"
            params.append(export_type)

        query += " ORDER BY created_at DESC LIMIT %s OFFSET %s"
        params.extend([limit, offset])

        cursor.execute(query, params)
        exports = cursor.fetchall()

        # Get total count
        count_query = "SELECT COUNT(*) FROM trip_exports WHERE user_id = %s"
        count_params = [current_user["id"]]
        if export_type:
            count_query += " AND export_type = %s"
            count_params.append(export_type)

        cursor.execute(count_query, count_params)
        total_count = cursor.fetchone()[0]

        return JSONResponse({
            "data": [
                {
                    "id": str(e[0]),
                    "tour_id": str(e[1]) if e[1] else None,
                    "destination_id": str(e[2]) if e[2] else None,
                    "export_type": e[3],
                    "trip_config": e[4],
                    "created_at": e[5].isoformat() if e[5] else None
                }
                for e in exports
            ],
            "count": total_count
        })

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )


# DELETE: Remove trip export
@router.delete("/{export_id}")
async def delete_trip_export(
    export_id: str,
    current_user: dict = Depends(get_current_user),
    db = Depends(get_db)
):
    """
    Delete a trip export
    """
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header"
        )

    try:
        cursor = db.cursor()

        # Verify ownership
        cursor.execute("SELECT user_id FROM trip_exports WHERE id = %s", [export_id])
        export = cursor.fetchone()

        if not export:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Trip export not found"
            )

        if export[0] != current_user["id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to delete this export"
            )

        # Delete
        cursor.execute("DELETE FROM trip_exports WHERE id = %s", [export_id])
        db.commit()

        return JSONResponse({"message": "Trip export deleted successfully"})

    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )
