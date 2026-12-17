
from fastapi import APIRouter, HTTPException

from backend.app.services.conflict_engine import analyze_conflicts

router = APIRouter(
    prefix="/api/conflicts",
    tags=["Conflict Detection"]
)


@router.get("/analyze")
def get_conflicts():
    """Analyze potential infrastructure project conflicts."""

    try:
        return analyze_conflicts()

    except (OSError, ValueError, KeyError) as error:
        raise HTTPException(
            status_code=500,
            detail=f"Conflict analysis failed: {error}"
        ) from error
