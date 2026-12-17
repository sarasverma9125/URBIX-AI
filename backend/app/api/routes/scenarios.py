from fastapi import APIRouter, HTTPException

from backend.app.schemas.scenario import ScenarioRequest
from backend.app.services.scenario_engine import (
    simulate_project_delay,
)

router = APIRouter(
    prefix="/api/scenarios",
    tags=["What-If Scenario Simulator"],
)


@router.post("/simulate")
def run_scenario(request: ScenarioRequest):
    try:
        return simulate_project_delay(
            project_id=request.project_id,
            delay_days=request.delay_days,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error),
        ) from error

    except (OSError, KeyError) as error:
        raise HTTPException(
            status_code=500,
            detail=f"Scenario simulation failed: {error}",
        ) from error
