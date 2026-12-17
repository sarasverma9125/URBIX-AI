
from copy import deepcopy
from datetime import date, timedelta
from typing import Any

from backend.app.services.project_service import get_all_projects
from backend.app.services.conflict_engine import analyze_conflicts
from backend.app.services.essential_risk_engine import (
    analyze_essential_risks,
    load_essential_services,
    calculate_distance,
)


def simulate_project_delay(
    project_id: str,
    delay_days: int,
) -> dict[str, Any]:
    """Simulate a project delay without modifying original data."""

    if delay_days < 0 or delay_days > 365:
        raise ValueError(
            "Delay must be between 0 and 365 days."
        )

    projects = get_all_projects()

    selected_project = next(
        (p for p in projects if p["id"] == project_id),
        None,
    )

    if selected_project is None:
        raise ValueError(
            f"Project not found: {project_id}"
        )

    if selected_project["status"].lower() == "completed":
        raise ValueError(
            "Completed projects cannot be rescheduled."
        )

    # Keep independent copies of the original project data.
    original_projects = deepcopy(projects)

    simulated_projects = deepcopy(projects)

    # Analyze the original project schedule.
    before_conflicts = analyze_conflicts(original_projects)
    before_impacts = analyze_essential_risks()

    original_start = date.fromisoformat(
        selected_project["start_date"]
    )

    original_end = date.fromisoformat(
        selected_project["end_date"]
    )

    # Calculate the proposed schedule.
    proposed_start = original_start + timedelta(
        days=delay_days
    )

    proposed_end = original_end + timedelta(
        days=delay_days
    )

    # Modify only the selected project's simulated copy.
    simulated_project = next(
        p for p in simulated_projects
        if p["id"] == project_id
    )

    simulated_project["start_date"] = (
        proposed_start.isoformat()
    )

    simulated_project["end_date"] = (
        proposed_end.isoformat()
    )

    # Analyze conflicts using the shared conflict engine.
    after_conflicts = analyze_conflicts(
        simulated_projects
    )

    # Analyze essential-service impacts.
    after_impacts = _analyze_simulated_essential_risks(
        simulated_projects
    )

    conflict_change = (
        after_conflicts["total_conflicts"]
        - before_conflicts["total_conflicts"]
    )

    impact_change = (
        after_impacts["total_potential_impacts"]
        - before_impacts["total_potential_impacts"]
    )

    if conflict_change > 0:
        scenario_result = "MORE_POTENTIAL_CONFLICTS"
    elif conflict_change < 0:
        scenario_result = "FEWER_POTENTIAL_CONFLICTS"
    else:
        scenario_result = "NO_CHANGE_IN_CONFLICT_COUNT"

    return {
        "data_mode": "simulated",
        "scenario_type": "PROJECT_DELAY",
        "project_id": project_id,
        "project_name": selected_project["name"],
        "delay_days": delay_days,

        "original_schedule": {
            "start_date": original_start.isoformat(),
            "end_date": original_end.isoformat(),
        },

        "proposed_schedule": {
            "start_date": proposed_start.isoformat(),
            "end_date": proposed_end.isoformat(),
        },

        "conflict_analysis": {
            "before": before_conflicts["total_conflicts"],
            "after": after_conflicts["total_conflicts"],
            "change": conflict_change,
        },

        "essential_services_analysis": {
            "before": before_impacts["total_potential_impacts"],
            "after": after_impacts["total_potential_impacts"],
            "change": impact_change,
        },

        "scenario_result": scenario_result,

        "limitations": (
            "This is an illustrative simulation using synthetic "
            "project and service data. It shifts one project's "
            "dates only. It does not optimize other project "
            "schedules or model actual road closures and "
            "service disruptions."
        ),
    }


def _analyze_simulated_essential_risks(
    projects: list[dict[str, Any]],
) -> dict[str, Any]:
    """
    Analyze spatial relationships between simulated projects
    and essential services.

    Date changes alone do not change spatial overlap.
    """

    service_data = load_essential_services()["services"]

    impacts = []

    for project in projects:

        for service in service_data:

            distance = calculate_distance(
                project["location"],
                service["location"],
            )

            spatial_overlap = distance <= (
                project["radius"] + service["access_radius"]
            )

            if spatial_overlap:

                impacts.append({
                    "project_id": project["id"],
                    "service_id": service["id"],
                    "distance_meters": round(distance, 2),
                    "risk_level": (
                        "CRITICAL"
                        if service["importance"] == "critical"
                        else "HIGH"
                    ),
                })

    return {
        "total_potential_impacts": len(impacts),
        "impacts": impacts,
    }
