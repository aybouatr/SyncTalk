import asyncio
from collections.abc import Callable

from google import genai
from google.genai import types
from pydantic import ValidationError

from app.core.config import Settings
from app.prompts.feedback_prompt import FEEDBACK_PROMPT
from app.schemas.feedback import GeminiFeedbackResult


class GeminiServiceError(Exception):
    """Base class for Gemini communication failures safe to expose generically."""


class GeminiConfigurationError(GeminiServiceError):
    pass


class GeminiTimeoutError(GeminiServiceError):
    pass


class GeminiMalformedResponseError(GeminiServiceError):
    pass


class GeminiSafetyError(GeminiServiceError):
    pass


class GeminiApiError(GeminiServiceError):
    pass


class GeminiService:
    def __init__(self, settings: Settings, client_factory: Callable[..., object] = genai.Client):
        self.settings = settings
        self._client_factory = client_factory
        self._client: object | None = None

    def _get_client(self) -> object:
        if not self.settings.gemini_api_key:
            raise GeminiConfigurationError("Gemini is not configured. Set GEMINI_API_KEY.")
        if self._client is None:
            self._client = self._client_factory(api_key=self.settings.gemini_api_key)
        return self._client

    async def analyze_audio(self, audio_bytes: bytes, mime_type: str) -> GeminiFeedbackResult:
        try:
            response = await asyncio.wait_for(
                asyncio.to_thread(self._generate, audio_bytes, mime_type),
                timeout=self.settings.request_timeout_seconds,
            )
        except TimeoutError as exc:
            raise GeminiTimeoutError("Gemini analysis timed out.") from exc
        except GeminiServiceError:
            raise
        except Exception as exc:
            raise GeminiApiError("Gemini could not analyze the audio.") from exc
        return self._parse_response(response)

    def _generate(self, audio_bytes: bytes, mime_type: str) -> object:
        client = self._get_client()
        return client.models.generate_content(
            model=self.settings.gemini_model,
            contents=[
                FEEDBACK_PROMPT,
                types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
            ],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=GeminiFeedbackResult,
            ),
        )

    @staticmethod
    def _parse_response(response: object) -> GeminiFeedbackResult:
        prompt_feedback = getattr(response, "prompt_feedback", None)
        if prompt_feedback and getattr(prompt_feedback, "block_reason", None):
            raise GeminiSafetyError("Gemini could not analyze this audio due to a safety restriction.")
        try:
            parsed = getattr(response, "parsed", None)
            if isinstance(parsed, GeminiFeedbackResult):
                return parsed
            text = getattr(response, "text", None)
            if not text:
                raise ValueError("Empty model response")
            return GeminiFeedbackResult.model_validate_json(text)
        except (ValidationError, ValueError, TypeError) as exc:
            raise GeminiMalformedResponseError("Gemini returned an invalid structured response.") from exc
