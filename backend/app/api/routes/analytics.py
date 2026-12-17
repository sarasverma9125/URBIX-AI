from fastapi import APIRouter, HTTPException

from backend.app.services.analytics_engine import (
    generate_analytics,
)


router = APIRouter(
    prefix="/api/analytics",
    tags=["Analytics Dashboard"],
)


@router.get("/overview")
def get_analytics_overview():
    """Return consolidated URBIX-AI analytics."""

    try:
        return generate_analytics()

    except (OSError, ValueError, KeyError) as error:
        raise HTTPException(
            status_code=500,
            detail=f"Analytics generation failed: {error}",
        ) from error
