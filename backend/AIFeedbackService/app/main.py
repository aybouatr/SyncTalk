from time import perf_counter
from uuid import uuid4

from fastapi import Depends, FastAPI, File, UploadFile

from app.ai import analyze_audio
from app.config import Settings, get_settings
from app.schemas import ErrorResponse, FeedbackResponse, HealthResponse, ProcessingInfo

app = FastAPI(title="AI Speech Feedback API", version="0.1.0")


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

    @after_this_request
    def store_feedback(response: Response) -> Response:
        if response.status_code == 200:
            feedback = response.json()
            httpx = get_httpx_client() // http:///api/Feedback/
            store_feedback(feedback)
        return response
