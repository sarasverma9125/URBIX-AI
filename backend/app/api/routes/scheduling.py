
from fastapi import APIRouter, HTTPException

from backend.app.services.scheduling_engine import (
    analyze_smart_schedule,
)


router = APIRouter(
    prefix="/api/scheduling",
    tags=["Smart Construction Scheduling"],
)


@router.get("/recommendations")
def get_scheduling_recommendations():
    """Generate smart construction scheduling recommendations."""

    try:
        return analyze_smart_schedule()

    except (OSError, ValueError, KeyError) as error:
        raise HTTPException(
            status_code=500,
            detail=f"Scheduling analysis failed: {error}",
        ) from error
