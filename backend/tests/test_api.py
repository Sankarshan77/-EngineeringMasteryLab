"""
Backend API Tests for Engineering Mastery Lab.

Run with:
    backend\\.venv\\Scripts\\pytest.exe backend\\tests
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_health_endpoint(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_sql_sandbox_select_and_insert(client: TestClient) -> None:
    reset_resp = client.post("/api/sandbox/sql/reset")
    assert reset_resp.status_code == 200

    select_resp = client.post(
        "/api/sandbox/sql/execute",
        json={"sql": "SELECT name, role FROM users ORDER BY id;"},
    )
    assert select_resp.status_code == 200
    data = select_resp.json()
    assert data["success"] is True
    assert len(data["rows"]) >= 3
    assert data["rows"][0]["name"] == "Sankarshan"


def test_redis_simulator_commands(client: TestClient) -> None:
    set_resp = client.post(
        "/api/sandbox/redis/execute",
        json={"command": 'SET test:key "hello_redis"'},
    )
    assert set_resp.status_code == 200
    assert set_resp.json()["output"] == "OK"

    get_resp = client.post(
        "/api/sandbox/redis/execute",
        json={"command": "GET test:key"},
    )
    assert get_resp.status_code == 200
    assert get_resp.json()["output"] == '"hello_redis"'


def test_progress_and_dashboard_persistence(client: TestClient) -> None:
    save_resp = client.post(
        "/api/progress/topics",
        json={
            "topic_id": "redis-fundamentals",
            "category": "Databases",
            "status": "completed",
            "confidence_score": 4,
            "quiz_score": 90.0,
            "notes": "Understood O(1) hash table and TTL.",
        },
    )
    assert save_resp.status_code == 200
    assert save_resp.json()["topic_id"] == "redis-fundamentals"

    dash_resp = client.get("/api/progress/dashboard")
    assert dash_resp.status_code == 200
    dash = dash_resp.json()
    assert dash["completed_topics"] >= 1
    assert dash["current_streak_days"] >= 1
