
from fastapi import APIRouter

from backend.app.core.config import settings

router = APIRouter(
    tags=["System Health"]
)


@router.get("/health")
def health_check():
    """Check URBIX-AI backend operational status."""

    dataset_available = settings.PROJECTS_FILE.exists()

    return {
        "status": "healthy" if dataset_available else "degraded",
        "project": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "backend": "FastAPI",
        "data_mode": settings.DATA_MODE,
        "dataset_available": dataset_available
    }
