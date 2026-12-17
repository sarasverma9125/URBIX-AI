import json
import os
from pathlib import Path
from typing import Any
from uuid import uuid4

from backend.app.core.config import settings
from backend.app.schemas.project import Project, ProjectCreate, ProjectUpdate


class ProjectDataError(Exception):
    """Raised when project dataset cannot be loaded or validated."""


def load_dataset() -> dict[str, Any]:
    dataset_path = settings.PROJECTS_FILE

    if not dataset_path.exists():
        raise ProjectDataError(
            f"Project dataset not found: {dataset_path}"
        )

    try:
        with dataset_path.open("r", encoding="utf-8") as file:
            dataset = json.load(file)
    except json.JSONDecodeError as error:
        raise ProjectDataError(
            f"Invalid JSON in project dataset: {error}"
        ) from error
    except OSError as error:
        raise ProjectDataError(
            f"Unable to read project dataset: {error}"
        ) from error

    if not isinstance(dataset, dict):
        raise ProjectDataError("Dataset must be a JSON object.")

    if not isinstance(dataset.get("projects"), list):
        raise ProjectDataError(
            "Dataset must contain a projects list."
        )

    return dataset


def save_dataset(dataset: dict[str, Any]) -> None:
    dataset_path = settings.PROJECTS_FILE
    temporary_path = dataset_path.with_suffix(
        dataset_path.suffix + ".tmp"
    )

    try:
        with temporary_path.open("w", encoding="utf-8") as file:
            json.dump(dataset, file, indent=2, ensure_ascii=False)
            file.flush()
            os.fsync(file.fileno())

        temporary_path.replace(dataset_path)

    except OSError as error:
        if temporary_path.exists():
            temporary_path.unlink(missing_ok=True)

        raise ProjectDataError(
            f"Unable to save project dataset: {error}"
        ) from error


def get_all_projects() -> list[dict[str, Any]]:
    return load_dataset()["projects"]


def get_project_by_id(project_id: str) -> dict[str, Any] | None:
    for project in get_all_projects():
        if project.get("id") == project_id:
            return project

    return None


def get_project_summary() -> dict[str, Any]:
    dataset = load_dataset()
    projects = dataset["projects"]

    return {
        "data_mode": dataset.get("data_mode", "unknown"),
        "city": dataset.get("city", "Unknown"),
        "total_projects": len(projects),
        "projects": projects,
    }


def generate_project_id(department: str) -> str:
    prefixes = {
        "roads": "RD",
        "road": "RD",
        "water": "WP",
        "electricity": "EL",
        "drainage": "DR",
    }

    prefix = prefixes.get(department.strip().lower(), "PR")
    projects = get_all_projects()

    existing_numbers = []

    for project in projects:
        project_id = project.get("id", "")

        if (
            isinstance(project_id, str)
            and project_id.startswith(prefix)
            and project_id[len(prefix):].isdigit()
        ):
            existing_numbers.append(
                int(project_id[len(prefix):])
            )

    next_number = max(existing_numbers, default=0) + 1

    return f"{prefix}{next_number:03d}"


def create_project(project_data: ProjectCreate) -> dict[str, Any]:
    dataset = load_dataset()

    project_id = generate_project_id(project_data.department)

    project = Project(
        id=project_id,
        **project_data.model_dump()
    )

    if any(
        item.get("id") == project_id
        for item in dataset["projects"]
    ):
        raise ProjectDataError(
            f"Project ID already exists: {project_id}"
        )

    dataset["projects"].append(
        project.model_dump(mode="json")
    )

    save_dataset(dataset)

    return project.model_dump(mode="json")


def update_project(
    project_id: str,
    project_data: ProjectUpdate
) -> dict[str, Any] | None:

    dataset = load_dataset()

    for index, existing_project in enumerate(dataset["projects"]):
        if existing_project.get("id") == project_id:

            updated_project = Project(
                id=project_id,
                **project_data.model_dump()
            )

            dataset["projects"][index] = (
                updated_project.model_dump(mode="json")
            )

            save_dataset(dataset)

            return updated_project.model_dump(mode="json")

    return None


def delete_project(project_id: str) -> bool:
    dataset = load_dataset()
    projects = dataset["projects"]

    for index, project in enumerate(projects):
        if project.get("id") == project_id:
            del projects[index]
            save_dataset(dataset)
            return True

    return False
