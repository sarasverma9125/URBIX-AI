
import json
import math
from datetime import date
from typing import Any

from backend.app.core.config import settings
from backend.app.services.risk_engine import calculate_risk_score


DATASET_PATH = settings.PROJECTS_FILE


def calculate_distance(loc1, loc2):
    """Calculate geographical distance using the Haversine formula."""

    lat1, lon1 = loc1
    lat2, lon2 = loc2

    earth_radius = 6_371_000

    lat1 = math.radians(lat1)
    lat2 = math.radians(lat2)

    delta_lat = lat2 - lat1
    delta_lon = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(delta_lon / 2) ** 2
    )

    a = max(0.0, min(1.0, a))

    c = 2 * math.atan2(
        math.sqrt(a),
        math.sqrt(1 - a),
    )

    return earth_radius * c


def calculate_overlap_days(project1, project2):
    """Calculate inclusive overlapping calendar days."""

    start1 = date.fromisoformat(project1["start_date"])
    end1 = date.fromisoformat(project1["end_date"])

    start2 = date.fromisoformat(project2["start_date"])
    end2 = date.fromisoformat(project2["end_date"])

    overlap_start = max(start1, start2)
    overlap_end = min(end1, end2)

    if overlap_start > overlap_end:
        return 0

    return (overlap_end - overlap_start).days + 1


def analyze_conflicts(
    projects: list[dict[str, Any]] | None = None,
):
    """
    Detect potential spatial and temporal infrastructure conflicts.

    If projects are provided, analyze those projects directly.
    Otherwise, load projects from the configured dataset.

    The supplied project list is never modified.
    """

    data_mode = "simulated"

    if projects is None:

        if not DATASET_PATH.exists():
            raise FileNotFoundError(
                f"Project dataset not found: {DATASET_PATH}"
            )

        with DATASET_PATH.open(
            "r",
            encoding="utf-8",
        ) as file:
            dataset = json.load(file)

        projects = dataset["projects"]
        data_mode = dataset.get("data_mode", "unknown")

    conflicts = []

    for i, project1 in enumerate(projects):

        for project2 in projects[i + 1:]:

            distance = calculate_distance(
                project1["location"],
                project2["location"],
            )

            spatial_overlap = distance <= (
                project1["radius"] + project2["radius"]
            )

            if not spatial_overlap:
                continue

            overlap_days = calculate_overlap_days(
                project1,
                project2,
            )

            if overlap_days <= 0:
                continue

            conflict = {
                "project_1": project1["name"],
                "project_2": project2["name"],
                "department_1": project1["department"],
                "department_2": project2["department"],
                "priority_1": project1["priority"],
                "priority_2": project2["priority"],
                "distance_meters": round(distance, 2),
                "overlap_days": overlap_days,
                "conflict_type": (
                    "Potential Spatial and Temporal Overlap"
                ),
            }

            risk_analysis = calculate_risk_score(conflict)

            conflict.update(risk_analysis)

            conflict["severity"] = risk_analysis["risk_level"]

            conflict["recommendation"] = (
                "Review the shared work zone and coordinate "
                "project schedules between departments."
            )

            conflicts.append(conflict)

    return {
        "data_mode": data_mode,
        "total_projects": len(projects),
        "total_conflicts": len(conflicts),
        "conflicts": conflicts,
    }
