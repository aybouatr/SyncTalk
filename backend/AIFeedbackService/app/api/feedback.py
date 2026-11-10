import logging
import time
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from app.core.config import Settings, get_settings
from app.schemas.feedback import ErrorResponse, FeedbackResponse
from app.services.feedback_service import FeedbackService
from app.services.gemini_service import (
    GeminiApiError,
    GeminiConfigurationError,
    GeminiMalformedResponseError,
    GeminiSafetyError,
    GeminiService,
    GeminiTimeoutError,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1", tags=["feedback"])
ALLOWED_AUDIO_MIME_TYPES = {"audio/wav", "audio/x-wav", "audio/mpeg", "audio/webm", "audio/ogg", "audio/mp4"}
CHUNK_SIZE = 1024 * 1024


def get_feedback_service(settings: Settings = Depends(get_settings)) -> FeedbackService:
    return FeedbackService(GeminiService(settings))


async def _read_limited(upload: UploadFile, max_bytes: int) -> bytes:
    chunks: list[bytes] = []
    total = 0
    while chunk := await upload.read(CHUNK_SIZE):
        total += len(chunk)
        if total > max_bytes:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Audio file exceeds the configured maximum size.",
            )
        chunks.append(chunk)
    return b"".join(chunks)


@router.post(
    "/feedback",
    response_model=FeedbackResponse,
    responses={400: {"model": ErrorResponse}, 413: {"model": ErrorResponse}, 422: {"model": ErrorResponse}, 502: {"model": ErrorResponse}, 503: {"model": ErrorResponse}, 504: {"model": ErrorResponse}},
)
async def create_feedback(
    audio: UploadFile | None = File(default=None, description="Original recorded audio file."),
    service: FeedbackService = Depends(get_feedback_service),
    settings: Settings = Depends(get_settings),
) -> FeedbackResponse:
    request_id = str(uuid4())
    started = time.perf_counter()
    if audio is None:
        raise HTTPException(status_code=400, detail="An audio file is required.")
    mime_type = (audio.content_type or "").lower()
    if mime_type not in ALLOWED_AUDIO_MIME_TYPES:
        raise HTTPException(status_code=415, detail="Unsupported audio MIME type.")
    try:
        audio_bytes = await _read_limited(audio, settings.max_audio_size_bytes)
        if not audio_bytes:
            raise HTTPException(status_code=400, detail="Audio file is empty.")
        result = await service.analyze_audio(audio_bytes, mime_type, request_id)
        logger.info("feedback_success request_id=%s mime_type=%s size=%s duration_ms=%s model=%s", request_id, mime_type, len(audio_bytes), int((time.perf_counter() - started) * 1000), result.processing.model)
        return result
    except HTTPException:
        raise
    except GeminiConfigurationError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except GeminiTimeoutError as exc:
        raise HTTPException(status_code=504, detail="Speech analysis timed out. Please try again.") from exc
    except GeminiSafetyError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except GeminiMalformedResponseError as exc:
        raise HTTPException(status_code=502, detail="Speech analysis returned an invalid response.") from exc
    except GeminiApiError as exc:
        raise HTTPException(status_code=502, detail="Speech analysis service is unavailable.") from exc
    except Exception as exc:
        logger.exception("feedback_failure request_id=%s", request_id)
        raise HTTPException(status_code=500, detail="Unable to process audio.") from exc
    finally:
        if audio:
            await audio.close()
