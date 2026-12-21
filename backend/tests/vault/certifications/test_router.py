import uuid

from fastapi.testclient import TestClient

from career_copilot.main import app

client = TestClient(app)

VALID_CERTIFICATION = {
    "name": "Example Cloud Practitioner",
    "issuer": "Example Co",
    "issue_date": "2025-03-01",
    "expiry_date": "2028-03-01",
    "credential_url": "https://example.com/verify/ABC123",
}


# --- POST /certifications ---
def test_create_certification_with_valid_data():
    create_response = client.post("/api/certifications", json=VALID_CERTIFICATION)

    assert create_response.status_code == 201

    data = create_response.json()

    assert data["name"] == VALID_CERTIFICATION["name"]
    assert data["issuer"] == VALID_CERTIFICATION["issuer"]
    assert data["issue_date"] == VALID_CERTIFICATION["issue_date"]
    assert data["expiry_date"] == VALID_CERTIFICATION["expiry_date"]
    assert data["credential_url"] == VALID_CERTIFICATION["credential_url"]
    assert "id" in data


def test_create_certification_without_optional_fields_returns_201():
    certification = VALID_CERTIFICATION.copy()
    del certification["expiry_date"]
    del certification["credential_url"]

    create_response = client.post("/api/certifications", json=certification)

    assert create_response.status_code == 201

    data = create_response.json()

    assert data["expiry_date"] is None
    assert data["credential_url"] is None


def test_create_certification_with_empty_name_returns_422():
    create_response = client.post("/api/certifications", json={**VALID_CERTIFICATION, "name": ""})

    assert create_response.status_code == 422


def test_create_certification_with_empty_issuer_returns_422():
    create_response = client.post("/api/certifications", json={**VALID_CERTIFICATION, "issuer": ""})

    assert create_response.status_code == 422


def test_create_certification_without_issue_date_returns_422():
    certification = VALID_CERTIFICATION.copy()
    del certification["issue_date"]

    create_response = client.post("/api/certifications", json=certification)

    assert create_response.status_code == 422


def test_create_certification_with_expiry_date_before_issue_date_returns_422():
    create_response = client.post(
        "/api/certifications", json={**VALID_CERTIFICATION, "expiry_date": "2025-02-28"}
    )

    assert create_response.status_code == 422


def test_create_certification_with_expiry_date_equal_to_issue_date_returns_201():
    create_response = client.post(
        "/api/certifications", json={**VALID_CERTIFICATION, "expiry_date": "2025-03-01"}
    )

    assert create_response.status_code == 201


def test_create_certification_with_invalid_url_returns_422():
    create_response = client.post(
        "/api/certifications", json={**VALID_CERTIFICATION, "credential_url": "not a url"}
    )

    assert create_response.status_code == 422


# --- GET /certifications ---
def test_list_certifications_returns_newest_first():
    older = {**VALID_CERTIFICATION, "issue_date": "2020-03-01", "expiry_date": None}
    newer = VALID_CERTIFICATION

    # Create the older one first, so the test fails if the list is not sorted.
    assert client.post("/api/certifications", json=older).status_code == 201
    assert client.post("/api/certifications", json=newer).status_code == 201

    get_response = client.get("/api/certifications")

    assert get_response.status_code == 200

    data = get_response.json()

    assert len(data) == 2
    assert data[0]["issue_date"] == newer["issue_date"]
    assert data[1]["issue_date"] == older["issue_date"]


def test_list_certifications_returns_empty_list_when_no_certifications():
    get_response = client.get("/api/certifications")

    assert get_response.status_code == 200
    assert get_response.json() == []


# --- GET /certifications/{id} ---
def test_get_certification_by_id_returns_certification():
    create_response = client.post("/api/certifications", json=VALID_CERTIFICATION)

    assert create_response.status_code == 201

    certification_id = create_response.json()["id"]

    get_response = client.get(f"/api/certifications/{certification_id}")

    assert get_response.status_code == 200

    data = get_response.json()

    assert data["id"] == certification_id
    assert data["name"] == VALID_CERTIFICATION["name"]
    assert data["issuer"] == VALID_CERTIFICATION["issuer"]
    assert data["credential_url"] == VALID_CERTIFICATION["credential_url"]


def test_get_certification_by_id_returns_404_when_not_found():
    get_response = client.get(f"/api/certifications/{uuid.uuid4()}")

    assert get_response.status_code == 404
    assert get_response.json()["detail"] == "Certification not found"


def test_get_certification_by_id_returns_422_when_id_is_invalid():
    get_response = client.get("/api/certifications/abc")

    assert get_response.status_code == 422


# --- PUT /certifications/{id} ---
def test_update_certification_returns_updated_certification():
    create_response = client.post("/api/certifications", json=VALID_CERTIFICATION)

    assert create_response.status_code == 201

    certification_id = create_response.json()["id"]

    update_response = client.put(
        f"/api/certifications/{certification_id}",
        json={**VALID_CERTIFICATION, "name": "Example Cloud Architect"},
    )

    assert update_response.status_code == 200
    assert update_response.json()["name"] == "Example Cloud Architect"

    get_response = client.get(f"/api/certifications/{certification_id}")

    assert get_response.json()["name"] == "Example Cloud Architect"


def test_update_certification_sets_expiry_date_to_none_when_not_sent():
    create_response = client.post("/api/certifications", json=VALID_CERTIFICATION)

    assert create_response.status_code == 201

    certification_id = create_response.json()["id"]

    certification = VALID_CERTIFICATION.copy()
    del certification["expiry_date"]

    update_response = client.put(f"/api/certifications/{certification_id}", json=certification)

    assert update_response.status_code == 200
    assert update_response.json()["expiry_date"] is None


def test_update_certification_returns_404_when_not_found():
    update_response = client.put(f"/api/certifications/{uuid.uuid4()}", json=VALID_CERTIFICATION)

    assert update_response.status_code == 404
    assert update_response.json()["detail"] == "Certification not found"


def test_update_certification_returns_422_when_id_is_invalid():
    update_response = client.put("/api/certifications/abc", json=VALID_CERTIFICATION)

    assert update_response.status_code == 422


def test_update_certification_returns_422_when_body_is_invalid():
    create_response = client.post("/api/certifications", json=VALID_CERTIFICATION)

    assert create_response.status_code == 201

    certification_id = create_response.json()["id"]

    update_response = client.put(
        f"/api/certifications/{certification_id}",
        json={**VALID_CERTIFICATION, "expiry_date": "2025-02-28"},
    )

    assert update_response.status_code == 422


# --- DELETE /certifications/{id} ---
def test_delete_certification_returns_204():
    create_response = client.post("/api/certifications", json=VALID_CERTIFICATION)

    assert create_response.status_code == 201

    certification_id = create_response.json()["id"]

    delete_response = client.delete(f"/api/certifications/{certification_id}")

    assert delete_response.status_code == 204
    assert delete_response.content == b""

    get_response = client.get(f"/api/certifications/{certification_id}")

    assert get_response.status_code == 404


def test_delete_certification_returns_404_when_not_found():
    delete_response = client.delete(f"/api/certifications/{uuid.uuid4()}")

    assert delete_response.status_code == 404
    assert delete_response.json()["detail"] == "Certification not found"


def test_delete_certification_returns_422_when_id_is_invalid():
    delete_response = client.delete("/api/certifications/abc")

    assert delete_response.status_code == 422
