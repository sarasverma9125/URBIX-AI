
import json

import pytest
from fastapi.testclient import TestClient

from backend.app.core.config import settings
from backend.app.main import app


@pytest.fixture
def client(tmp_path, monkeypatch):
    dataset_path = tmp_path / "projects.json"

    dataset = {
        "data_mode": "simulated",
        "city": "Test City",
        "projects": [],
    }

    dataset_path.write_text(
        json.dumps(dataset, indent=2),
        encoding="utf-8",
    )

    monkeypatch.setattr(settings, "PROJECTS_FILE", dataset_path)

    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def valid_project():
    return {
        "name": "Test Road Project",
        "department": "roads",
        "type": "road_repair",
        "location": [25.45, 82.85],
        "radius": 100,
        "start_date": "2027-01-01",
        "end_date": "2027-02-01",
        "priority": "high",
        "status": "planned",
    }


def test_get_projects_empty_dataset(client):
    response = client.get("/api/projects/")

    assert response.status_code == 200
    assert response.json()["total_projects"] == 0
    assert response.json()["projects"] == []


def test_create_project(client, valid_project):
    response = client.post("/api/projects/", json=valid_project)

    assert response.status_code == 201

    data = response.json()

    assert data["id"] == "RD001"
    assert data["name"] == "Test Road Project"
    assert data["department"] == "roads"


def test_get_project_by_id(client, valid_project):
    create_response = client.post(
        "/api/projects/",
        json=valid_project,
    )

    project_id = create_response.json()["id"]

    response = client.get(f"/api/projects/{project_id}")

    assert response.status_code == 200
    assert response.json()["id"] == project_id
    assert response.json()["name"] == valid_project["name"]


def test_update_project(client, valid_project):
    create_response = client.post(
        "/api/projects/",
        json=valid_project,
    )

    project_id = create_response.json()["id"]

    updated_project = {
        **valid_project,
        "name": "Updated Road Project",
        "priority": "medium",
    }

    response = client.put(
        f"/api/projects/{project_id}",
        json=updated_project,
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Updated Road Project"
    assert response.json()["priority"] == "medium"


def test_delete_project(client, valid_project):
    create_response = client.post(
        "/api/projects/",
        json=valid_project,
    )

    project_id = create_response.json()["id"]

    response = client.delete(f"/api/projects/{project_id}")

    assert response.status_code == 200
    assert response.json()["project_id"] == project_id

    get_response = client.get(f"/api/projects/{project_id}")

    assert get_response.status_code == 404


def test_get_nonexistent_project(client):
    response = client.get("/api/projects/INVALID999")

    assert response.status_code == 404


def test_update_nonexistent_project(client, valid_project):
    response = client.put(
        "/api/projects/INVALID999",
        json=valid_project,
    )

    assert response.status_code == 404


def test_delete_nonexistent_project(client):
    response = client.delete("/api/projects/INVALID999")

    assert response.status_code == 404


def test_create_project_validation_error(client):
    invalid_project = {
        "name": "A",
        "department": "roads",
        "type": "road_repair",
        "location": [25.45, 82.85],
        "radius": 100,
        "start_date": "2027-01-01",
        "end_date": "2027-02-01",
        "priority": "high",
        "status": "planned",
    }

    response = client.post(
        "/api/projects/",
        json=invalid_project,
    )

    assert response.status_code == 422


def test_create_project_invalid_coordinates(client, valid_project):
    valid_project["location"] = [120, 85]

    response = client.post(
        "/api/projects/",
        json=valid_project,
    )

    assert response.status_code == 422


def test_create_project_invalid_dates(client, valid_project):
    valid_project["start_date"] = "2027-03-01"
    valid_project["end_date"] = "2027-01-01"

    response = client.post(
        "/api/projects/",
        json=valid_project,
    )

    assert response.status_code == 422
