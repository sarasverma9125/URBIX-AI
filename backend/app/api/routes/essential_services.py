
from fastapi import APIRouter, HTTPException

from backend.app.services.essential_risk_engine import (
    analyze_essential_risks,
)


router = APIRouter(
    prefix="/api/essential-services",
    tags=["Essential Services Risk Analysis"],
)


@router.get("/analyze")
def get_essential_service_impacts():
    """Analyze potential impacts on essential public services."""

    try:
        return analyze_essential_risks()

    except (OSError, ValueError, KeyError) as error:
        raise HTTPException(
            status_code=500,
            detail=f"Essential services analysis failed: {error}",
        ) from error
