import pytest
from fastapi.testclient import TestClient
from pydantic_ai.exceptions import ModelHTTPError
from pydantic_ai.messages import ModelResponse, ToolCallPart
from pydantic_ai.models.function import FunctionModel

from career_copilot.core.config import settings
from career_copilot.job_postings.router import get_llm
from career_copilot.main import app

client = TestClient(app)

POSTING = {"text": "Example Co is looking for a Backend Developer. Python is required."}

REQUIREMENTS = {
    "title": "Backend Developer",
    "company": "Example Co",
    "required": ["Python"],
    "preferred": ["Docker"],
    "responsibilities": ["Build REST APIs"],
    "keywords": ["Python", "Docker", "REST"],
}


@pytest.fixture
def fake_llm():
    """Replace the LLM with one that always answers REQUIREMENTS; return what it was sent."""
    sent = []

    def answer(messages, info):
        sent.extend(messages)
        return ModelResponse(parts=[ToolCallPart(info.output_tools[0].name, REQUIREMENTS)])

    app.dependency_overrides[get_llm] = lambda: FunctionModel(answer)
    yield sent
    del app.dependency_overrides[get_llm]


@pytest.fixture
def failing_llm():
    """Replace the LLM with one that always fails."""

    def fail(messages, info):
        raise ModelHTTPError(status_code=500, model_name="fake")

    app.dependency_overrides[get_llm] = lambda: FunctionModel(fail)
    yield
    del app.dependency_overrides[get_llm]


# --- POST /job-postings/analyze ---
def test_analyze_job_posting_returns_the_requirements(fake_llm):
    response = client.post("/api/job-postings/analyze", json=POSTING)

    assert response.status_code == 200
    assert response.json() == REQUIREMENTS


def test_analyze_job_posting_sends_the_text_to_the_llm(fake_llm):
    client.post("/api/job-postings/analyze", json=POSTING)

    assert fake_llm[0].parts[0].content == POSTING["text"]


def test_analyze_job_posting_with_empty_text_returns_422(fake_llm):
    response = client.post("/api/job-postings/analyze", json={"text": ""})

    assert response.status_code == 422


def test_analyze_job_posting_with_too_long_text_returns_422(fake_llm):
    response = client.post("/api/job-postings/analyze", json={"text": "a" * 20_001})

    assert response.status_code == 422


def test_analyze_job_posting_returns_503_when_the_llm_is_not_configured(monkeypatch):
    monkeypatch.setattr(settings, "llm_provider", None)

    response = client.post("/api/job-postings/analyze", json=POSTING)

    assert response.status_code == 503
    assert response.json()["detail"] == "The LLM is not configured"


def test_analyze_job_posting_returns_502_when_the_llm_fails(failing_llm):
    response = client.post("/api/job-postings/analyze", json=POSTING)

    assert response.status_code == 502
    assert response.json()["detail"] == "The LLM did not answer"


def test_analyze_job_posting_logs_why_the_llm_failed(failing_llm, caplog):
    client.post("/api/job-postings/analyze", json=POSTING)

    assert "The LLM call failed: status_code: 500" in caplog.text
