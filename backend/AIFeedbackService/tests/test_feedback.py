from tempfile import SpooledTemporaryFile

import httpx
import pytest
from fastapi import HTTPException
from starlette.datastructures import Headers, UploadFile

from app.api.feedback import create_feedback
from app.core.config import Settings
from app.main import app
from app.schemas.feedback import EmotionFeedback, FeedbackResponse, GrammarFeedback, ProcessingInfo, PronunciationFeedback
from app.services.gemini_service import GeminiApiError, GeminiMalformedResponseError


class FakeFeedbackService:
    async def analyze_audio(self, audio_bytes: bytes, mime_type: str, request_id: str) -> FeedbackResponse:
        return FeedbackResponse(request_id=request_id, transcript="Hello world.", pronunciation=PronunciationFeedback(score=80, summary="Generally clear."), grammar=GrammarFeedback(score=100, corrected_text="Hello world."), emotion=EmotionFeedback(primary="neutral", confidence=0.8, explanation="Stable delivery."), processing=ProcessingInfo(duration_ms=1, model="test-model"))


class FailingFeedbackService:
    def __init__(self, error: Exception):
        self.error = error

    async def analyze_audio(self, audio_bytes: bytes, mime_type: str, request_id: str):
        raise self.error


def upload(data: bytes, mime_type: str = "audio/wav") -> UploadFile:
    file = SpooledTemporaryFile(max_size=2 * 1024 * 1024)
    file.write(data)
    file.seek(0)
    return UploadFile(filename="sample.wav", file=file, headers=Headers({"content-type": mime_type}))


@pytest.mark.asyncio
async def test_openapi_exposes_audio_file_upload() -> None:
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
        schema = (await client.get("/openapi.json")).json()
    assert "multipart/form-data" in schema["paths"]["/api/v1/feedback"]["post"]["requestBody"]["content"]


@pytest.mark.asyncio
async def test_missing_audio() -> None:
    with pytest.raises(HTTPException) as exc:
        await create_feedback(audio=None, service=FakeFeedbackService(), settings=Settings())
    assert exc.value.status_code == 400


@pytest.mark.asyncio
async def test_empty_audio() -> None:
    with pytest.raises(HTTPException) as exc:
        await create_feedback(audio=upload(b""), service=FakeFeedbackService(), settings=Settings())
    assert exc.value.status_code == 400


@pytest.mark.asyncio
async def test_unsupported_mime_type() -> None:
    with pytest.raises(HTTPException) as exc:
        await create_feedback(audio=upload(b"hello", "text/plain"), service=FakeFeedbackService(), settings=Settings())
    assert exc.value.status_code == 415


@pytest.mark.asyncio
async def test_oversized_audio() -> None:
    with pytest.raises(HTTPException) as exc:
        await create_feedback(audio=upload(b"x" * (1024 * 1024 + 1)), service=FakeFeedbackService(), settings=Settings(MAX_AUDIO_SIZE_MB=1))
    assert exc.value.status_code == 413


@pytest.mark.asyncio
async def test_successful_feedback_with_mocked_gemini_service() -> None:
    response = await create_feedback(audio=upload(b"audio"), service=FakeFeedbackService(), settings=Settings())
    assert response.transcript == "Hello world."
    assert response.processing.model == "test-model"
    assert response.request_id


@pytest.mark.asyncio
async def test_gemini_failure_is_translated() -> None:
    with pytest.raises(HTTPException) as exc:
        await create_feedback(audio=upload(b"audio"), service=FailingFeedbackService(GeminiApiError("failed")), settings=Settings())
    assert exc.value.status_code == 502


@pytest.mark.asyncio
async def test_malformed_gemini_response_is_translated() -> None:
    with pytest.raises(HTTPException) as exc:
        await create_feedback(audio=upload(b"audio"), service=FailingFeedbackService(GeminiMalformedResponseError("bad JSON")), settings=Settings())
    assert exc.value.status_code == 502
