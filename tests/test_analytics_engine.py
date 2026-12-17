
import hashlib

from backend.app.services.analytics_engine import generate_analytics


def test_analytics_output_structure():
    result = generate_analytics()

    required_fields = {
        "project",
        "data_mode",
        "overview",
        "project_analytics",
        "conflict_analytics",
        "essential_services_analytics",
        "scheduling_analytics",
        "limitations",
    }

    assert required_fields.issubset(result.keys())


def test_demo_project_count():
    result = generate_analytics()

    assert result["overview"]["total_projects"] == 10


def test_project_department_distribution():
    result = generate_analytics()

    departments = result["project_analytics"]["by_department"]

    assert departments == {
        "Roads": 3,
        "Water": 3,
        "Electricity": 2,
        "Drainage": 2,
    }


def test_project_status_distribution():
    result = generate_analytics()

    statuses = result["project_analytics"]["by_status"]

    assert statuses["planned"] == 9
    assert statuses["active"] == 1


def test_project_priority_distribution():
    result = generate_analytics()

    priorities = result["project_analytics"]["by_priority"]

    assert priorities["high"] == 6
    assert priorities["medium"] == 3
    assert priorities["low"] == 1


def test_conflict_analytics():
    result = generate_analytics()

    conflicts = result["conflict_analytics"]

    assert conflicts["total_conflicts"] == 6
    assert conflicts["risk_distribution"]["critical"] == 4
    assert conflicts["risk_distribution"]["high"] == 2


def test_conflict_risk_distribution_total():
    result = generate_analytics()

    distribution = result["conflict_analytics"]["risk_distribution"]

    assert sum(distribution.values()) == (
        result["conflict_analytics"]["total_conflicts"]
    )


def test_essential_services_analytics():
    result = generate_analytics()

    services = result["essential_services_analytics"]

    assert services["total_services"] == 7
    assert services["total_potential_impacts"] == 30


def test_essential_service_type_distribution():
    result = generate_analytics()

    distribution = (
        result["essential_services_analytics"]["by_service_type"]
    )

    assert sum(distribution.values()) == 30


def test_essential_service_risk_distribution():
    result = generate_analytics()

    services = result["essential_services_analytics"]
    distribution = services["by_risk_level"]

    assert sum(distribution.values()) == services["total_potential_impacts"]


def test_scheduling_analytics():
    result = generate_analytics()

    scheduling = result["scheduling_analytics"]

    assert scheduling["total_adjusted_projects"] == 5
    assert scheduling["total_delay_days"] == 160
    assert scheduling["average_delay_days"] == 32
    assert scheduling["method"] == "Greedy rule-based scheduling prototype"


def test_overview_matches_engine_results():
    result = generate_analytics()

    overview = result["overview"]
    conflicts = result["conflict_analytics"]
    services = result["essential_services_analytics"]
    scheduling = result["scheduling_analytics"]

    assert overview["total_potential_conflicts"] == conflicts["total_conflicts"]
    assert overview["total_potential_service_impacts"] == services["total_potential_impacts"]
    assert overview["total_adjusted_projects"] == scheduling["total_adjusted_projects"]
    assert overview["total_recommended_delay_days"] == scheduling["total_delay_days"]


def test_analytics_data_mode_is_simulated():
    result = generate_analytics()

    assert result["data_mode"] == "simulated"


def test_limitations_are_disclosed():
    result = generate_analytics()

    assert "simulated data" in result["limitations"]
    assert "rule-based prototype engines" in result["limitations"]


def test_repeated_analytics_returns_same_results():
    first = generate_analytics()
    second = generate_analytics()

    assert first == second


def test_project_dataset_is_not_modified():
    from backend.app.core.config import settings

    dataset_path = settings.PROJECTS_FILE

    before_hash = hashlib.sha256(
        dataset_path.read_bytes()
    ).hexdigest()

    generate_analytics()

    after_hash = hashlib.sha256(
        dataset_path.read_bytes()
    ).hexdigest()

    assert before_hash == after_hash
