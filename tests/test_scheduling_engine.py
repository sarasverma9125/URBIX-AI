
import hashlib

from backend.app.services.scheduling_engine import analyze_smart_schedule


def test_schedule_output_structure():
    result = analyze_smart_schedule()

    required_fields = {
        "data_mode",
        "total_projects",
        "total_adjusted_projects",
        "total_delay_days",
        "method",
        "schedule",
        "adjustments",
        "limitations",
    }

    assert required_fields.issubset(result.keys())


def test_demo_dataset_project_count():
    result = analyze_smart_schedule()

    assert result["total_projects"] == 10
    assert len(result["schedule"]) == 10


def test_scheduling_method_is_correct():
    result = analyze_smart_schedule()

    assert result["method"] == "Greedy rule-based scheduling prototype"


def test_adjusted_project_count_is_correct():
    result = analyze_smart_schedule()

    actual_adjusted = sum(
        1 for item in result["schedule"]
        if item["schedule_status"] == "ADJUSTED"
    )

    assert result["total_adjusted_projects"] == actual_adjusted


def test_total_delay_days_is_correct():
    result = analyze_smart_schedule()

    calculated_delay = sum(
        item["delay_days"] for item in result["schedule"]
    )

    assert result["total_delay_days"] == calculated_delay


def test_delay_days_are_never_negative():
    result = analyze_smart_schedule()

    for item in result["schedule"]:
        assert item["delay_days"] >= 0


def test_schedule_status_matches_delay():
    result = analyze_smart_schedule()

    for item in result["schedule"]:
        if item["delay_days"] > 0:
            assert item["schedule_status"] == "ADJUSTED"
        else:
            assert item["schedule_status"] == "UNCHANGED"


def test_proposed_dates_preserve_project_duration():
    from datetime import date

    result = analyze_smart_schedule()

    for item in result["schedule"]:
        original_start = date.fromisoformat(
            item["original_start_date"]
        )
        original_end = date.fromisoformat(
            item["original_end_date"]
        )
        proposed_start = date.fromisoformat(
            item["proposed_start_date"]
        )
        proposed_end = date.fromisoformat(
            item["proposed_end_date"]
        )

        original_duration = (original_end - original_start).days
        proposed_duration = (proposed_end - proposed_start).days

        assert original_duration == proposed_duration


def test_active_and_completed_projects_remain_fixed():
    result = analyze_smart_schedule()

    for item in result["schedule"]:
        if item["status"] in ("active", "completed"):
            assert item["original_start_date"] == item["proposed_start_date"]
            assert item["original_end_date"] == item["proposed_end_date"]
            assert item["delay_days"] == 0


def test_priority_ordering():
    result = analyze_smart_schedule()
    schedule = result["schedule"]

    fixed = [
        item for item in schedule
        if item["status"] in ("active", "completed")
    ]

    planned = [
        item for item in schedule
        if item["status"] not in ("active", "completed")
    ]

    priority_order = {
        "high": 3,
        "medium": 2,
        "low": 1,
    }

    for group in (fixed, planned):
        priorities = [
            priority_order.get(item["priority"].lower(), 1)
            for item in group
        ]

        assert priorities == sorted(priorities, reverse=True)


def test_blockers_have_valid_structure():
    result = analyze_smart_schedule()

    for item in result["schedule"]:
        for blocker in item["blockers"]:
            assert "project_id" in blocker
            assert "project_name" in blocker


def test_adjustments_match_schedule():
    result = analyze_smart_schedule()

    adjusted_ids = {
        item["project_id"]
        for item in result["schedule"]
        if item["delay_days"] > 0
    }

    adjustment_ids = {
        item["project_id"]
        for item in result["adjustments"]
    }

    assert adjusted_ids == adjustment_ids


def test_dataset_is_not_modified():
    from backend.app.services import conflict_engine

    dataset_path = conflict_engine.DATASET_PATH

    before_hash = hashlib.sha256(
        dataset_path.read_bytes()
    ).hexdigest()

    analyze_smart_schedule()

    after_hash = hashlib.sha256(
        dataset_path.read_bytes()
    ).hexdigest()

    assert before_hash == after_hash


def test_repeated_analysis_returns_same_results():
    first = analyze_smart_schedule()
    second = analyze_smart_schedule()

    assert first == second


def test_limitations_are_disclosed():
    result = analyze_smart_schedule()

    assert "simulated data" in result["limitations"]
    assert "not an optimized" in result["limitations"]
