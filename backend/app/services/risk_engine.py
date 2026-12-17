
from typing import Any


# Initial rule-based weights (prototype configuration)
WEIGHTS = {
    "proximity": 0.35,
    "schedule": 0.25,
    "priority": 0.25,
    "department": 0.15,
}

PRIORITY_SCORES = {
    "low": 30,
    "medium": 65,
    "high": 100,
}

# Illustrative interaction scores for the prototype.
DEPARTMENT_INTERACTION = {
    frozenset(["roads", "water"]): 100,
    frozenset(["roads", "electricity"]): 90,
    frozenset(["roads", "drainage"]): 95,
    frozenset(["water", "electricity"]): 85,
    frozenset(["water", "drainage"]): 90,
    frozenset(["electricity", "drainage"]): 85,
}


def calculate_proximity_score(distance: float) -> float:
    """Score closer project locations as higher risk."""

    if distance <= 50:
        return 100.0

    if distance >= 1000:
        return 0.0

    return round(100 * (1000 - distance) / 950, 2)


def calculate_schedule_score(overlap_days: int) -> float:
    """Score longer schedule overlaps as higher risk."""

    return round(min(overlap_days / 30, 1.0) * 100, 2)


def calculate_priority_score(
    priority1: str,
    priority2: str
) -> float:
    """Combine the priorities of both projects."""

    score1 = PRIORITY_SCORES.get(priority1.lower(), 30)
    score2 = PRIORITY_SCORES.get(priority2.lower(), 30)

    return (score1 + score2) / 2


def calculate_department_score(
    department1: str,
    department2: str
) -> float:
    """Estimate interaction risk between departments."""

    pair = frozenset([
        department1.lower(),
        department2.lower()
    ])

    if department1.lower() == department2.lower():
        return 70.0

    return float(DEPARTMENT_INTERACTION.get(pair, 50))


def calculate_risk_score(conflict: dict[str, Any]) -> dict[str, Any]:
    """Calculate an explainable rule-based risk score."""

    proximity = calculate_proximity_score(
        conflict["distance_meters"]
    )

    schedule = calculate_schedule_score(
        conflict["overlap_days"]
    )

    priority = calculate_priority_score(
        conflict.get("priority_1", "medium"),
        conflict.get("priority_2", "medium")
    )

    department = calculate_department_score(
        conflict["department_1"],
        conflict["department_2"]
    )

    total_score = (
        proximity * WEIGHTS["proximity"]
        + schedule * WEIGHTS["schedule"]
        + priority * WEIGHTS["priority"]
        + department * WEIGHTS["department"]
    )

    score = round(total_score)

    if score >= 75:
        risk_level = "CRITICAL"
    elif score >= 50:
        risk_level = "HIGH"
    elif score >= 25:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    return {
        "risk_score": score,
        "risk_level": risk_level,
        "risk_breakdown": {
            "proximity_score": round(proximity, 2),
            "schedule_score": round(schedule, 2),
            "priority_score": round(priority, 2),
            "department_score": round(department, 2),
        },
        "scoring_method": "Rule-based prototype"
    }
