
import pytest

from backend.app.services.scenario_engine import simulate_project_delay


def test_valid_project_delay():
    result = simulate_project_delay("WP001", 60)

    assert result["project_id"] == "WP001"
    assert result["delay_days"] == 60
    assert result["original_schedule"]["start_date"] == "2027-01-15"
    assert result["proposed_schedule"]["start_date"] == "2027-03-16"
    assert result["conflict_analysis"]["before"] == 6
    assert result["conflict_analysis"]["after"] == 4
    assert result["scenario_result"] == "FEWER_POTENTIAL_CONFLICTS"


def test_zero_delay():
    result = simulate_project_delay("WP001", 0)

    assert result["original_schedule"] == result["proposed_schedule"]
    assert result["conflict_analysis"]["change"] == 0
    assert result["essential_services_analysis"]["change"] == 0
    assert result["scenario_result"] == "NO_CHANGE_IN_CONFLICT_COUNT"


def test_invalid_project_id():
    with pytest.raises(ValueError, match="Project not found"):
        simulate_project_delay("INVALID999", 60)


@pytest.mark.parametrize("delay", [-1, 366])
def test_invalid_delay_range(delay):
    with pytest.raises(ValueError, match="Delay must be between 0 and 365"):
        simulate_project_delay("WP001", delay)


def test_original_dataset_is_not_modified():
    from backend.app.services import conflict_engine
    from pathlib import Path
    import hashlib

    dataset_path = conflict_engine.DATASET_PATH

    before_hash = hashlib.sha256(dataset_path.read_bytes()).hexdigest()

    simulate_project_delay("WP001", 60)

    after_hash = hashlib.sha256(dataset_path.read_bytes()).hexdigest()

    assert before_hash == after_hash
