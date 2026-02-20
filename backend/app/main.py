"""Ticket2Escape FastAPI Backend."""
from urllib.parse import urlparse

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.routers import tours, destinations, config, query_forms, visitors, admin, users, search_logs, tab_visits, hotels, ticket_searches, car_searches, car_rentals, lowest_flights, auth, testimonials
# TODO: Fix trip_exports and public_share routers - have incomplete db dependency implementation
# from app.routers import trip_exports, public_share

settings = get_settings()

# Build CORS origins: frontend URL + www/non-www variant for production
_cors_origins = [settings.frontend_url, "http://localhost:3000", "http://localhost:3001"]
if settings.frontend_url.startswith("https://"):
    parsed = urlparse(settings.frontend_url)
    domain = parsed.netloc
    if domain.startswith("www."):
        root_url = f"https://{domain[4:]}"
        if root_url not in _cors_origins:
            _cors_origins.append(root_url)
    else:
        www_url = f"https://www.{domain}"
        if www_url not in _cors_origins:
            _cors_origins.append(www_url)

app = FastAPI(
    title="Ticket2Escape API",
    description="Travel website backend API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"message": "Ticket2Escape API", "status": "ok"}


@app.get("/health")
async def health():
    return {"status": "healthy"}


# Include routers
app.include_router(tours.router, prefix="/api/tours", tags=["tours"])
app.include_router(destinations.router, prefix="/api/destinations", tags=["destinations"])
app.include_router(config.router, prefix="/api/config", tags=["config"])
app.include_router(query_forms.router, prefix="/api/query-forms", tags=["query-forms"])
app.include_router(visitors.router, prefix="/api/visitors", tags=["visitors"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])
app.include_router(users.router, prefix="/api/users", tags=["users"])
app.include_router(search_logs.router, prefix="/api/search-logs", tags=["search-logs"])
app.include_router(tab_visits.router, prefix="/api/tab-visits", tags=["tab-visits"])
app.include_router(hotels.router, prefix="/api/hotels", tags=["hotels"])
app.include_router(ticket_searches.router, prefix="/api/ticket-searches", tags=["ticket-searches"])
app.include_router(car_searches.router, prefix="/api/car-searches", tags=["car-searches"])
app.include_router(car_rentals.router, prefix="/api/car-rentals", tags=["car-rentals"])
app.include_router(lowest_flights.router, prefix="/api/lowest-flights", tags=["lowest-flights"])
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(testimonials.router, prefix="/api/testimonials", tags=["testimonials"])
# TODO: Re-enable trip_exports and public_share after fixing incomplete db dependency
# app.include_router(trip_exports.router)  # Routers already have /api/users/me/trip-exports prefix
# app.include_router(public_share.router)  # Routers already have /api prefix
