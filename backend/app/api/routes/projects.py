from fastapi import APIRouter, HTTPException, status

from backend.app.schemas.project import ProjectCreate, ProjectUpdate
from backend.app.services.project_service import (
    ProjectDataError,
    create_project,
    delete_project,
    get_project_by_id,
    get_project_summary,
    update_project,
)

router = APIRouter(
    prefix="/api/projects",
    tags=["Infrastructure Projects"],
)


@router.get("/")
def get_projects():
    try:
        return get_project_summary()
    except ProjectDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@router.get("/{project_id}")
def get_project(project_id: str):
    try:
        project = get_project_by_id(project_id)
        if project is None:
            raise HTTPException(status_code=404, detail="Project not found.")
        return project
    except ProjectDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@router.post("/", status_code=status.HTTP_201_CREATED)
def add_project(project_data: ProjectCreate):
    try:
        return create_project(project_data)
    except ProjectDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@router.put("/{project_id}")
def edit_project(project_id: str, project_data: ProjectUpdate):
    try:
        project = update_project(project_id, project_data)
        if project is None:
            raise HTTPException(status_code=404, detail="Project not found.")
        return project
    except ProjectDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@router.delete("/{project_id}")
def remove_project(project_id: str):
    try:
        deleted = delete_project(project_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Project not found.")
        return {
            "message": "Project deleted successfully.",
            "project_id": project_id,
        }
    except ProjectDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error
