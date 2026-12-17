
import copy
import pytest

from backend.app.services import essential_risk_engine as engine


def test_distance_between_same_coordinates():
    distance = engine.calculate_distance(
        [28.6139, 77.2090],
        [28.6139, 77.2090],
    )
    assert distance == pytest.approx(0, abs=0.001)


def test_distance_between_known_coordinates():
    distance = engine.calculate_distance([0, 0], [0, 1])
    assert distance == pytest.approx(111194.9, rel=0.001)


def test_distance_is_symmetric():
    first = engine.calculate_distance([28.6, 77.2], [28.7, 77.3])
    second = engine.calculate_distance([28.7, 77.3], [28.6, 77.2])
    assert first == pytest.approx(second)


def test_load_essential_services():
    dataset = engine.load_essential_services()

    assert isinstance(dataset, dict)
    assert isinstance(dataset["services"], list)
    assert len(dataset["services"]) > 0


def test_missing_services_file_raises_error(monkeypatch, tmp_path):
    missing_file = tmp_path / "missing_services.json"
    monkeypatch.setattr(engine, "SERVICES_FILE", missing_file)

    with pytest.raises(FileNotFoundError):
        engine.load_essential_services()


def test_invalid_services_dataset_raises_error(monkeypatch, tmp_path):
    invalid_file = tmp_path / "services.json"
    invalid_file.write_text('{"projects": []}', encoding="utf-8")

    monkeypatch.setattr(engine, "SERVICES_FILE", invalid_file)

    with pytest.raises(ValueError, match="services list"):
        engine.load_essential_services()


def test_essential_risk_analysis_structure():
    result = engine.analyze_essential_risks()

    assert result["total_projects"] == 10
    assert result["total_services"] == 7
    assert result["total_potential_impacts"] == 30
    assert len(result["impacts"]) == 30


def test_essential_risk_levels():
    result = engine.analyze_essential_risks()

    for impact in result["impacts"]:
        assert impact["risk_level"] in ["CRITICAL", "HIGH"]

        if impact["service_type"] == "hospital":
            assert impact["risk_level"] == "CRITICAL"


def test_impact_response_fields():
    result = engine.analyze_essential_risks()

    required_fields = {
        "project_id",
        "project_name",
        "service_id",
        "service_name",
        "service_type",
        "distance_meters",
        "risk_level",
        "impact_status",
        "recommendation",
    }

    for impact in result["impacts"]:
        assert required_fields.issubset(impact.keys())
        assert impact["distance_meters"] >= 0
        assert impact["impact_status"] == "Potential Access Zone Overlap"


def test_essential_services_dataset_not_modified():
    dataset_path = engine.SERVICES_FILE
    original_content = dataset_path.read_bytes()

    engine.analyze_essential_risks()

    assert dataset_path.read_bytes() == original_content


def test_repeated_analysis_returns_same_results():
    first = engine.analyze_essential_risks()
    second = engine.analyze_essential_risks()

    assert first == second
