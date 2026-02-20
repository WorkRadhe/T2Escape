"""
Public Share & Cost Estimation Router
- GET /api/share/{token} - Public trip preview
- GET /api/tours/{slug}/cost-estimate - Calculate trip cost
"""

from fastapi import APIRouter, HTTPException, status, Query, Path
from fastapi.responses import JSONResponse
from datetime import datetime

from app.database import get_supabase
# TODO: This router uses incomplete db dependency - needs Supabase refactoring

router = APIRouter(tags=["public-share", "cost-estimation"])


# GET: Public share endpoint
@router.get("/api/share/{shared_token}")
async def get_public_share(
    shared_token: str = Path(..., min_length=1, max_length=32),
    db = None
):
    """
    Get public trip details by shared token (no auth required)
    Rate-limited to prevent scraping
    """
    try:
        if db is None:
            db = next(get_db())

        cursor = db.cursor()

        # Fetch trip export with shared token
        query = """
            SELECT
                te.id,
                te.trip_config,
                te.tour_id,
                te.destination_id,
                te.created_at,
                te.expires_at,
                p.full_name,
                t.name as tour_name,
                t.description as tour_description,
                t.nights,
                d.name as destination_name
            FROM trip_exports te
            LEFT JOIN profiles p ON te.user_id = p.id
            LEFT JOIN tours t ON te.tour_id = t.id
            LEFT JOIN destinations d ON te.destination_id = d.id
            WHERE te.shared_token = %s
            AND (te.expires_at IS NULL OR te.expires_at > NOW())
        """

        cursor.execute(query, [shared_token])
        result = cursor.fetchone()

        if not result:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Share link not found or expired"
            )

        (export_id, trip_config, tour_id, dest_id, created_at, expires_at,
         shared_by, tour_name, tour_desc, nights, dest_name) = result

        # Return shared trip details
        return JSONResponse({
            "id": str(export_id),
            "tour": {
                "id": str(tour_id) if tour_id else None,
                "name": tour_name,
                "description": tour_desc,
                "nights": nights
            },
            "destination": {
                "name": dest_name
            },
            "trip_config": trip_config,
            "shared_by": shared_by,
            "shared_at": created_at.isoformat() if created_at else None,
            "expires_at": expires_at.isoformat() if expires_at else None
        })

    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )


# GET: Cost Estimation for a tour
@router.get("/api/tours/{slug}/cost-estimate")
async def calculate_tour_cost(
    slug: str = Path(..., min_length=1),
    pax: int = Query(..., ge=1, description="Number of travelers"),
    category: str = Query(..., min_length=1, description="Room category"),
    nights: int = Query(..., ge=1, description="Number of nights"),
    rooms: int = Query(..., ge=1, description="Number of rooms"),
    extra_beds: int = Query(0, ge=0, description="Extra beds"),
    children_no_bed: int = Query(0, ge=0, description="Children without bed"),
    include_transport: bool = Query(True, description="Include transport cost"),
    db = None
):
    """
    Calculate trip cost based on tour slug and configuration
    Returns: accommodation, transport, total costs with breakdown
    """
    try:
        if db is None:
            db = next(get_db())

        cursor = db.cursor()

        # 1. Get tour details by slug
        cursor.execute("""
            SELECT id, name, nights, destination_id
            FROM tours
            WHERE slug = %s
        """, [slug])
        tour = cursor.fetchone()

        if not tour:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Tour not found"
            )

        tour_id, tour_name, tour_nights, dest_id = tour

        # 2. Get rate card for destination and category
        cursor.execute("""
            SELECT rc.id, rc.name, rcr.rate_per_pax
            FROM rate_cards rc
            JOIN rate_card_rates rcr ON rc.id = rcr.rate_card_id
            WHERE rc.destination_id = %s
            AND rcr.category = %s
            AND rc.is_active = TRUE
            LIMIT 1
        """, [dest_id, category])
        rate_card = cursor.fetchone()

        if not rate_card:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Rate card not found for {category} category in this destination"
            )

        rate_card_id, rate_card_name, rate_per_pax = rate_card

        # 3. Calculate costs
        accommodation_cost = rate_per_pax * pax * nights
        transport_cost = 0

        if include_transport:
            # Estimate transport cost (can be refined with actual travel options)
            transport_cost = 100 * pax  # Basic placeholder, update with actual logic
            # You can also fetch from travel_options table for more accurate pricing

        total_cost = accommodation_cost + transport_cost
        per_person_cost = total_cost / pax if pax > 0 else 0

        return JSONResponse({
            "tour": {
                "id": str(tour_id),
                "name": tour_name,
                "nights": nights,
                "days": nights + 1
            },
            "configuration": {
                "pax": pax,
                "category": category,
                "rooms": rooms,
                "extra_beds": extra_beds,
                "children_no_bed": children_no_bed,
                "include_transport": include_transport
            },
            "base_cost": int(accommodation_cost),
            "transport_cost": int(transport_cost),
            "per_person_cost": int(per_person_cost),
            "total_cost": int(total_cost),
            "breakdown": {
                "accommodation": f"₹{int(accommodation_cost):,}",
                "transport": f"₹{int(transport_cost):,}",
                "total": f"₹{int(total_cost):,}",
                "per_person": f"₹{int(per_person_cost):,}"
            },
            "rate_card": {
                "id": str(rate_card_id),
                "name": rate_card_name
            }
        })

    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )
