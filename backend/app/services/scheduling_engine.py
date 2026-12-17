
from datetime import date, timedelta
from typing import Any

from backend.app.core.config import settings
from backend.app.services.conflict_engine import calculate_distance
from backend.app.services.project_service import get_all_projects


PRIORITY_ORDER = {
    "high": 3,
    "medium": 2,
    "low": 1,
}


def analyze_smart_schedule() -> dict[str, Any]:
    """Generate illustrative rule-based construction schedules."""

    projects = get_all_projects()

    ordered_projects = sorted(
        projects,
        key=lambda project: (
            0 if project["status"] in ("active", "completed") else 1,
            -PRIORITY_ORDER.get(project["priority"].lower(), 1),
            project["start_date"],
            project["id"],
        ),
    )

    scheduled = []
    results = []
    adjustments = []

    for project in ordered_projects:
        original_start = date.fromisoformat(project["start_date"])
        original_end = date.fromisoformat(project["end_date"])

        duration_days = (original_end - original_start).days + 1

        proposed_start = original_start
        proposed_end = original_end

        blockers = {}
        is_fixed = project["status"] in ("active", "completed")

        if not is_fixed:
            for _ in range(len(scheduled) + 1):

                overlapping_projects = []

                for previous in scheduled:
                    distance = calculate_distance(
                        project["location"],
                        previous["location"],
                    )

                    spatial_overlap = distance <= (
                        project["radius"] + previous["radius"]
                    )

                    date_overlap = (
                        proposed_start <= previous["end_date"]
                        and proposed_end >= previous["start_date"]
                    )

                    if spatial_overlap and date_overlap:
                        overlapping_projects.append(previous)

                if not overlapping_projects:
                    break

                for item in overlapping_projects:
                    blockers[item["id"]] = item["name"]

                latest_end = max(
                    item["end_date"]
                    for item in overlapping_projects
                )

                proposed_start = latest_end + timedelta(days=1)

                proposed_end = proposed_start + timedelta(
                    days=duration_days - 1
                )

        delay_days = (proposed_start - original_start).days

        result = {
            "project_id": project["id"],
            "project_name": project["name"],
            "department": project["department"],
            "priority": project["priority"],
            "status": project["status"],
            "original_start_date": original_start.isoformat(),
            "original_end_date": original_end.isoformat(),
            "proposed_start_date": proposed_start.isoformat(),
            "proposed_end_date": proposed_end.isoformat(),
            "delay_days": delay_days,
            "schedule_status": (
                "ADJUSTED" if delay_days > 0 else "UNCHANGED"
            ),
            "blockers": [
                {"project_id": key, "project_name": value}
                for key, value in blockers.items()
            ],
        }

        results.append(result)

        scheduled.append({
            **project,
            "start_date": proposed_start,
            "end_date": proposed_end,
        })

        if delay_days > 0:
            adjustments.append({
                "project_id": project["id"],
                "project_name": project["name"],
                "delay_days": delay_days,
                "reason": (
                    "Potential spatial and schedule overlap "
                    "with an already scheduled project."
                ),
            })

    return {
        "data_mode": settings.DATA_MODE,
        "total_projects": len(projects),
        "total_adjusted_projects": len(adjustments),
        "total_delay_days": sum(
            item["delay_days"] for item in adjustments
        ),
        "method": "Greedy rule-based scheduling prototype",
        "schedule": results,
        "adjustments": adjustments,
        "limitations": (
            "Recommendations use simulated data and circular project "
            "buffers. They are illustrative, not an optimized or "
            "validated construction schedule."
        ),
    }
