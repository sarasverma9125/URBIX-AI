from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.core.config import settings

from backend.app.api.routes import (
    health,
    projects,
    conflicts,
    essential_services,
    scheduling,
    scenarios,
    analytics,
)


app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.PROJECT_DESCRIPTION,
    version=settings.VERSION,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(health.router)
app.include_router(projects.router)
app.include_router(conflicts.router)
app.include_router(essential_services.router)
app.include_router(scheduling.router)
app.include_router(scenarios.router)
app.include_router(analytics.router)


@app.get("/")
def home():
    return {
        "project": settings.PROJECT_NAME,
        "message": "Urban Infrastructure Intelligence API is running",
        "status": "operational",
        "version": settings.VERSION,
    }
