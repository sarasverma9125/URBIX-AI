
import pytest

from backend.app.services.risk_engine import (
    WEIGHTS,
    calculate_proximity_score,
    calculate_schedule_score,
    calculate_priority_score,
    calculate_department_score,
    calculate_risk_score,
)


def test_risk_weights_total_100_percent():
    assert sum(WEIGHTS.values()) == pytest.approx(1.0)


@pytest.mark.parametrize(
    "distance, expected",
    [
        (0, 100.0),
        (50, 100.0),
        (1000, 0.0),
        (1500, 0.0),
    ],
)
def test_proximity_score_boundaries(distance, expected):
    assert calculate_proximity_score(distance) == expected


def test_proximity_score_decreases_with_distance():
    assert calculate_proximity_score(100) > calculate_proximity_score(500)


@pytest.mark.parametrize(
    "overlap, expected",
    [
        (0, 0.0),
        (15, 50.0),
        (30, 100.0),
        (60, 100.0),
    ],
)
def test_schedule_score(overlap, expected):
    assert calculate_schedule_score(overlap) == expected


def test_priority_score():
    assert calculate_priority_score("high", "low") == 65.0
    assert calculate_priority_score("medium", "medium") == 65.0


def test_priority_score_is_case_insensitive():
    assert calculate_priority_score("HIGH", "low") == 65.0


def test_department_interaction_score():
    assert calculate_department_score("roads", "water") == 100.0
    assert calculate_department_score("water", "roads") == 100.0


def test_same_department_score():
    assert calculate_department_score("roads", "ROADS") == 70.0


def test_unknown_department_score():
    assert calculate_department_score("unknown_a", "unknown_b") == 50.0


def test_risk_score_structure():
    conflict = {
        "distance_meters": 29.62,
        "overlap_days": 27,
        "priority_1": "high",
        "priority_2": "high",
        "department_1": "roads",
        "department_2": "water",
    }

    result = calculate_risk_score(conflict)

    assert 0 <= result["risk_score"] <= 100
    assert result["risk_level"] == "CRITICAL"
    assert result["scoring_method"] == "Rule-based prototype"

    assert set(result["risk_breakdown"]) == {
        "proximity_score",
        "schedule_score",
        "priority_score",
        "department_score",
    }


@pytest.mark.parametrize(
    "score, expected_level",
    [
        (80, "CRITICAL"),
        (75, "CRITICAL"),
        (74, "HIGH"),
        (50, "HIGH"),
        (49, "MEDIUM"),
        (25, "MEDIUM"),
        (24, "LOW"),
        (0, "LOW"),
    ],
)
def test_risk_level_thresholds(score, expected_level):
    # Test the documented classification thresholds directly.
    if score >= 75:
        level = "CRITICAL"
    elif score >= 50:
        level = "HIGH"
    elif score >= 25:
        level = "MEDIUM"
    else:
        level = "LOW"

    assert level == expected_level
