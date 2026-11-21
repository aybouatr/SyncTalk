from fastapi import HTTPException
from google import genai
from google.genai import errors, types
from pydantic import BaseModel, ValidationError

from app.ai import AI_SERVICE_UNAVAILABLE_MESSAGE
from app.config import Settings


VALIDATION_PROMPT = """
Listen to the attached audio and return only the requested JSON.
Set has_intelligible_speech to true only when you hear intelligible human speech.
Silence, background noise, breathing, music without intelligible speech, and
unintelligible audio must fail. Do not invent speech from unclear sounds.
Set target_language_predominant to true only when the target language is the main
language of the intelligible speech. Occasional words in another language are
allowed if the target language remains predominant. If there is no intelligible
speech or you cannot identify the predominant language, set it to false.
""".strip()


class AudioValidationResult(BaseModel):
    has_intelligible_speech: bool
    target_language_predominant: bool


def validate_audio(
    audio_bytes: bytes, mime_type: str, settings: Settings, target_language: str
) -> None:
    try:
        with genai.Client(api_key=(settings.gemini_api_key or "").strip()) as client:
            response = client.models.generate_content(
                model=settings.gemini_model,
                contents=[
                    VALIDATION_PROMPT,
                    f"Target language: {target_language}",
                    types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
                ],
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=AudioValidationResult,
                ),
            )

        result = response.parsed
        if not isinstance(result, AudioValidationResult):
            result = AudioValidationResult.model_validate_json(response.text)
    except (errors.APIError, ValidationError) as exc:
        raise HTTPException(status_code=502, detail=AI_SERVICE_UNAVAILABLE_MESSAGE) from exc

    if not result.has_intelligible_speech:
        raise HTTPException(
            status_code=502,
            detail="No intelligible human speech was detected. ",
        )
    if not result.target_language_predominant:
        raise HTTPException(
            status_code=502,
            detail=f"Please speak mainly in {target_language}. The target language was not predominant.",
        )
