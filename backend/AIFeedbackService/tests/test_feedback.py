from types import SimpleNamespace
from unittest.mock import MagicMock
from uuid import UUID

import pytest
from fastapi.testclient import TestClient
from google.genai import errors

from app import ai
from app.config import Settings, get_settings
from app.main import app
from app.schemas import GeminiFeedbackResult


@pytest.fixture
def client():
    app.dependency_overrides[get_settings] = lambda: Settings(
        _env_file=None, GEMINI_API_KEY="test-key", GEMINI_MODEL="test-model"
    )
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


@pytest.fixture
def gemini(monkeypatch):
    sdk = MagicMock()
    sdk.__enter__.return_value = sdk
    factory = MagicMock(return_value=sdk)
    monkeypatch.setattr(ai.genai, "Client", factory)
    return factory, sdk


def result():
    return GeminiFeedbackResult(
        transcript="Bonjour tout le monde.",
        pronunciation={"score": None, "summary": "Une voix claire.", "issues": []},
        grammar={"score": 90, "corrected_text": None, "issues": []},
        emotion={"primary": "calm", "confidence": None, "explanation": "Un ton calme."},
    )


@pytest.mark.parametrize("parsed", [True, False])
def test_upload_returns_structured_multilingual_feedback(client, gemini, parsed):
    factory, sdk = gemini
    feedback = result()
    sdk.models.generate_content.return_value = SimpleNamespace(
        parsed=feedback if parsed else None, text=feedback.model_dump_json()
    )

    response = client.post(
        "/api/v1/feedback", files={"audio": ("recording.webm", b"original audio", "audio/webm")}
    )

    assert response.status_code == 200
    body = response.json()
    assert UUID(body.pop("request_id"))
    processing = body.pop("processing")
    assert processing["model"] == "test-model"
    assert processing["duration_ms"] >= 0
    assert body == feedback.model_dump()
    factory.assert_called_once_with(api_key="test-key")
    call = sdk.models.generate_content.call_args.kwargs
    assert call["model"] == "test-model"
    assert call["contents"][1].inline_data.data == b"original audio"
    assert call["contents"][1].inline_data.mime_type == "audio/webm"
    sdk.__exit__.assert_called_once()


def test_missing_upload(client, gemini):
    response = client.post("/api/v1/feedback")
    assert response.status_code == 422
    gemini[0].assert_not_called()


@pytest.mark.parametrize("key", [None, "", "   "])
def test_missing_api_key(client, gemini, key):
    app.dependency_overrides[get_settings] = lambda: Settings(
        _env_file=None, GEMINI_API_KEY=key
    )
    response = client.post(
        "/api/v1/feedback", files={"audio": ("recording.wav", b"audio", "audio/wav")}
    )
    assert response.status_code == 503
    assert response.json() == {"detail": "api_key_not_found"}
    gemini[0].assert_not_called()


@pytest.mark.parametrize("code,reason", [(401, ""), (403, ""), (400, "API_KEY_INVALID")])
def test_rejected_api_key(client, gemini, code, reason):
    sdk = gemini[1]
    sdk.models.generate_content.side_effect = errors.ClientError(
        code, {"error": {"code": code, "message": "Rejected", "details": [{"reason": reason}]}}
    )
    response = client.post(
        "/api/v1/feedback", files={"audio": ("recording.wav", b"audio", "audio/wav")}
    )
    assert response.status_code == 502
    assert response.json() == {"detail": "api_key_is_not_working"}
    sdk.__exit__.assert_called_once()
