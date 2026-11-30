from fastapi.testclient import TestClient

from career_copilot.main import app

client = TestClient(app)


def test_health_reports_ok():
    get_response = client.get("/api/health")

    assert get_response.status_code == 200
    assert get_response.json() == {"status": "ok"}


def test_openapi_names_operations_after_their_functions():
    get_response = client.get("/openapi.json")

    assert get_response.status_code == 200
    paths = get_response.json()["paths"]
    assert paths["/api/education"]["post"]["operationId"] == "create_education"

    operation_ids = [
        operation["operationId"] for path in paths.values() for operation in path.values()
    ]
    assert len(operation_ids) == len(set(operation_ids))
