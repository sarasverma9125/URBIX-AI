from collections import Counter
from typing import Any

from backend.app.core.config import settings
from backend.app.services.project_service import get_all_projects
from backend.app.services.conflict_engine import analyze_conflicts
from backend.app.services.essential_risk_engine import (
    analyze_essential_risks,
)
from backend.app.services.scheduling_engine import (
    analyze_smart_schedule,
)


def generate_analytics() -> dict[str, Any]:
    """Generate a consolidated analytics report for URBIX-AI."""

    projects = get_all_projects()
    conflicts_data = analyze_conflicts()
    services_data = analyze_essential_risks()
    schedule_data = analyze_smart_schedule()

    # Project statistics
    department_counts = Counter(
        project["department"] for project in projects
    )

    status_counts = Counter(
        project["status"] for project in projects
    )

    priority_counts = Counter(
        project["priority"] for project in projects
    )

    # Risk distribution
    risk_counts = Counter(
        conflict.get("risk_level", "UNKNOWN")
        for conflict in conflicts_data["conflicts"]
    )

    # Essential services statistics
    service_type_counts = Counter(
        impact["service_type"]
        for impact in services_data["impacts"]
    )

    service_risk_counts = Counter(
        impact["risk_level"]
        for impact in services_data["impacts"]
    )

    # Scheduling statistics
    adjustments = schedule_data["adjustments"]

    total_delay_days = sum(
        item["delay_days"] for item in adjustments
    )

    average_delay_days = (
        round(total_delay_days / len(adjustments), 2)
        if adjustments else 0
    )

    return {
        "project": settings.PROJECT_NAME,
        "data_mode": settings.DATA_MODE,

        "overview": {
            "total_projects": len(projects),
            "total_potential_conflicts": (
                conflicts_data["total_conflicts"]
            ),
            "total_potential_service_impacts": (
                services_data["total_potential_impacts"]
            ),
            "total_adjusted_projects": (
                schedule_data["total_adjusted_projects"]
            ),
            "total_recommended_delay_days": total_delay_days,
        },

        "project_analytics": {
            "by_department": dict(department_counts),
            "by_status": dict(status_counts),
            "by_priority": dict(priority_counts),
        },

        "conflict_analytics": {
            "total_conflicts": conflicts_data["total_conflicts"],
            "risk_distribution": {
                "critical": risk_counts.get("CRITICAL", 0),
                "high": risk_counts.get("HIGH", 0),
                "medium": risk_counts.get("MEDIUM", 0),
                "low": risk_counts.get("LOW", 0),
                "unknown": risk_counts.get("UNKNOWN", 0),
            },
        },

        "essential_services_analytics": {
            "total_services": services_data["total_services"],
            "total_potential_impacts": (
                services_data["total_potential_impacts"]
            ),
            "by_service_type": dict(service_type_counts),
            "by_risk_level": dict(service_risk_counts),
        },

        "scheduling_analytics": {
            "total_adjusted_projects": len(adjustments),
            "total_delay_days": total_delay_days,
            "average_delay_days": average_delay_days,
            "method": schedule_data["method"],
        },

        "limitations": (
            "Analytics are generated using simulated data and "
            "rule-based prototype engines. Potential overlaps are "
            "not confirmed real-world conflicts or disruptions."
        ),
    }
