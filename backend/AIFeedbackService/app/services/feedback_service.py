import time

from app.schemas.feedback import FeedbackResponse, ProcessingInfo
from app.services.gemini_service import GeminiService


class FeedbackService:
    """Transport-independent speech feedback use case."""

    def __init__(self, gemini_service: GeminiService):
        self.gemini_service = gemini_service

    async def analyze_audio(
        self, audio_bytes: bytes, mime_type: str, request_id: str
    ) -> FeedbackResponse:
        started = time.perf_counter()
        result = await self.gemini_service.analyze_audio(audio_bytes, mime_type)
        duration_ms = int((time.perf_counter() - started) * 1000)
        return FeedbackResponse(
            request_id=request_id,
            **result.model_dump(),
            processing=ProcessingInfo(
                duration_ms=duration_ms, model=self.gemini_service.settings.gemini_model
            ),
        )
