
import json
from math import radians, sin, cos, sqrt, atan2

from backend.app.core.config import settings


SERVICES_FILE = (
    settings.DATASET_DIR
    / "essential_services"
    / "services.json"
)


def calculate_distance(loc1, loc2):
    """Calculate distance between two geographical coordinates."""

    lat1, lon1 = loc1
    lat2, lon2 = loc2

    earth_radius = 6_371_000

    lat1 = radians(lat1)
    lat2 = radians(lat2)

    delta_lat = radians(lat2 - lat1)
    delta_lon = radians(lon2 - lon1)

    a = (
        sin(delta_lat / 2) ** 2
        + cos(lat1)
        * cos(lat2)
        * sin(delta_lon / 2) ** 2
    )

    a = max(0.0, min(1.0, a))

    return earth_radius * 2 * atan2(
        sqrt(a),
        sqrt(1 - a)
    )


def load_essential_services():
    """Load essential services from the JSON dataset."""

    if not SERVICES_FILE.exists():
        raise FileNotFoundError(
            f"Essential services dataset not found: {SERVICES_FILE}"
        )

    with SERVICES_FILE.open("r", encoding="utf-8") as file:
        dataset = json.load(file)

    if not isinstance(dataset.get("services"), list):
        raise ValueError("Dataset must contain a services list.")

    return dataset


def analyze_essential_risks():
    """Identify infrastructure projects near essential services."""

    from backend.app.services.project_service import get_all_projects

    dataset = load_essential_services()
    projects = get_all_projects()
    services = dataset["services"]

    impacts = []

    for project in projects:

        for service in services:

            distance = calculate_distance(
                project["location"],
                service["location"]
            )

            if distance <= (
                project["radius"] + service["access_radius"]
            ):

                if service["importance"] == "critical":
                    risk_level = "CRITICAL"
                else:
                    risk_level = "HIGH"

                impacts.append({
                    "project_id": project["id"],
                    "project_name": project["name"],
                    "service_id": service["id"],
                    "service_name": service["name"],
                    "service_type": service["type"],
                    "distance_meters": round(distance, 2),
                    "risk_level": risk_level,
                    "impact_status": "Potential Access Zone Overlap",
                    "recommendation": (
                        "Review emergency and public access routes "
                        "before approving construction schedules."
                    )
                })

    return {
        "data_mode": dataset.get("data_mode", "unknown"),
        "total_projects": len(projects),
        "total_services": len(services),
        "total_potential_impacts": len(impacts),
        "impacts": impacts
    }
