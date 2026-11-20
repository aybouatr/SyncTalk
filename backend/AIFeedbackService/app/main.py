import json
import logging
from time import perf_counter
from uuid import uuid4

from fastapi import Depends, FastAPI, File, HTTPException, Request, UploadFile
from fastapi.responses import StreamingResponse

from app.ai import AI_SERVICE_UNAVAILABLE_MESSAGE, analyze_audio, stream_audio
from app.config import Settings, get_settings
from app.rate_limit import check_rate_limit
from app.saveFeedack import save_feedback
from app.schemas import ErrorResponse, FeedbackResponse, HealthResponse, ProcessingInfo

app = FastAPI(title="AI Speech Feedback API", version="0.1.0")
logger = logging.getLogger(__name__)


@app.get("/health", response_model=HealthResponse, tags=["health"])
def health() -> HealthResponse:
    return HealthResponse(status="ok")


@app.post(
    "/api/v1/feedback",
    response_model=FeedbackResponse,
    responses={502: {"model": ErrorResponse}, 503: {"model": ErrorResponse}},
    tags=["feedback"],
)
def create_feedback(
    audio: UploadFile = File(description="Original recorded audio file."),
    settings: Settings = Depends(get_settings),
) -> FeedbackResponse:
    with audio.file:
        audio_bytes = audio.file.read()
    started = perf_counter()
    result = analyze_audio(audio_bytes, (audio.content_type or "").lower(), settings)
    return FeedbackResponse(
        request_id=str(uuid4()),
        **result.model_dump(),
        processing=ProcessingInfo(
            duration_ms=int((perf_counter() - started) * 1000), model=settings.gemini_model
        ),
    )


@app.post("/api/v1/feedback/stream", response_class=StreamingResponse, tags=["feedback"])
def create_feedback_stream(
    request: Request,
    audio: UploadFile = File(description="Original recorded audio file."),
    settings: Settings = Depends(get_settings),
) -> StreamingResponse:
    with audio.file:
        audio_bytes = audio.file.read()
    if not (settings.gemini_api_key or "").strip():
        raise HTTPException(status_code=503, detail=AI_SERVICE_UNAVAILABLE_MESSAGE)

    user_id = request.headers["X-Auth-User-Id"]
    check_rate_limit(user_id)

    def generate_messages():
        try:
            audio_type = (audio.content_type or "").lower()
            chunks = stream_audio(audio_bytes, audio_type, settings)
            response_chunks = []

            for chunk in chunks:
                response_chunks.append(chunk)
                message = {"type": "delta", "text": chunk}
                json_message = json.dumps(message)
                yield json_message + "\n"  # One message per line.

            message = {"type": "done"}
            yield json.dumps(message) + "\n"
            save_feedback(
                "".join(response_chunks), request.headers["X-User-Id"], settings.user_management_url
            )
        except HTTPException as exc:
            logger.warning("AI feedback stream failed: %s", exc.detail)
            message = {"type": "error", "detail": AI_SERVICE_UNAVAILABLE_MESSAGE}
            yield json.dumps(message) + "\n"
        except Exception:
            logger.exception("AI feedback stream failed")
            message = {"type": "error", "detail": AI_SERVICE_UNAVAILABLE_MESSAGE}
            yield json.dumps(message) + "\n"

    return StreamingResponse(
        generate_messages(),
        media_type="application/x-ndjson",
    )
