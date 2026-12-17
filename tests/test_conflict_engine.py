
import copy
import pytest

from backend.app.services.conflict_engine import (
    calculate_distance,
    calculate_overlap_days,
    analyze_conflicts,
)


def make_project(
    name,
    location,
    start_date,
    end_date,
    department="roads",
    priority="high",
    radius=100,
):
    return {
        "id": name,
        "name": name,
        "department": department,
        "priority": priority,
        "location": location,
        "radius": radius,
        "start_date": start_date,
        "end_date": end_date,
    }


# Distance calculation tests

def test_distance_between_same_coordinates():
    distance = calculate_distance(
        [28.6139, 77.2090],
        [28.6139, 77.2090],
    )
    assert distance == pytest.approx(0, abs=0.001)


def test_distance_between_known_coordinates():
    distance = calculate_distance([0, 0], [0, 1])
    assert distance == pytest.approx(111194.9, rel=0.001)


def test_distance_is_symmetric():
    distance1 = calculate_distance([28.6, 77.2], [28.7, 77.3])
    distance2 = calculate_distance([28.7, 77.3], [28.6, 77.2])
    assert distance1 == pytest.approx(distance2)


# Date overlap tests

def test_same_day_overlap_is_one_day():
    project1 = make_project(
        "A", [0, 0], "2027-01-01", "2027-01-01"
    )
    project2 = make_project(
        "B", [0, 0], "2027-01-01", "2027-01-01"
    )
    assert calculate_overlap_days(project1, project2) == 1


def test_partial_date_overlap():
    project1 = make_project(
        "A", [0, 0], "2027-01-01", "2027-01-10"
    )
    project2 = make_project(
        "B", [0, 0], "2027-01-05", "2027-01-15"
    )
    assert calculate_overlap_days(project1, project2) == 6


def test_non_overlapping_dates():
    project1 = make_project(
        "A", [0, 0], "2027-01-01", "2027-01-10"
    )
    project2 = make_project(
        "B", [0, 0], "2027-01-11", "2027-01-20"
    )
    assert calculate_overlap_days(project1, project2) == 0


# Conflict detection tests

def test_detects_spatial_and_temporal_conflict():
    projects = [
        make_project("A", [28.6139, 77.2090],
                     "2027-01-01", "2027-01-10"),
        make_project("B", [28.6139, 77.2090],
                     "2027-01-05", "2027-01-15",
                     department="water"),
    ]

    result = analyze_conflicts(projects)

    assert result["total_projects"] == 2
    assert result["total_conflicts"] == 1

    conflict = result["conflicts"][0]
    assert conflict["overlap_days"] == 6
    assert 0 <= conflict["risk_score"] <= 100
    assert conflict["severity"] == conflict["risk_level"]


def test_no_conflict_when_projects_are_far_apart():
    projects = [
        make_project("A", [0, 0], "2027-01-01", "2027-01-10"),
        make_project("B", [0, 1], "2027-01-01", "2027-01-10"),
    ]

    result = analyze_conflicts(projects)
    assert result["total_conflicts"] == 0


def test_no_conflict_when_dates_do_not_overlap():
    projects = [
        make_project("A", [0, 0], "2027-01-01", "2027-01-10"),
        make_project("B", [0, 0], "2027-01-11", "2027-01-20"),
    ]

    result = analyze_conflicts(projects)
    assert result["total_conflicts"] == 0


def test_input_projects_are_not_modified():
    projects = [
        make_project("A", [0, 0], "2027-01-01", "2027-01-10"),
        make_project("B", [0, 0], "2027-01-05", "2027-01-15"),
    ]
    original_projects = copy.deepcopy(projects)

    analyze_conflicts(projects)

    assert projects == original_projects


# Actual demo dataset test

def test_demo_dataset_conflict_count():
    result = analyze_conflicts()

    assert result["data_mode"] == "simulated"
    assert result["total_projects"] == 10
    assert result["total_conflicts"] == 6
