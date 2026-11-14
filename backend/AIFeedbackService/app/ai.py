from fastapi import HTTPException
from google import genai
from google.genai import errors, types

from app.config import Settings
from app.schemas import GeminiFeedbackResult


FEEDBACK_PROMPT = """
You are a supportive spoken-language coach. Analyze the attached ORIGINAL AUDIO recording directly.
Listen to how the speaker actually speaks; do not base pronunciation feedback solely on the transcript.

Return the requested JSON only. First create the best transcript you can. Then provide:
- pronunciation feedback based on audible speech: intelligibility, articulation, stress, rhythm, and unclear words;
- grammar feedback based on the spoken utterance, with only meaningful corrections;
- observable vocal delivery/tone, not a psychological or medical diagnosis.

Detect the language the speaker uses from the audio; do not assume English. Write the transcript in the
language(s) actually spoken, and write all user-facing feedback, summaries, explanations, corrections, and
advice in the predominant spoken language. For code-switching, preserve each language in the transcript and
use the predominant language for feedback. Keep the emotion "primary" value exactly as one of the schema's
English enum labels.

Be constructive and concise. Do not treat an accent or dialect variation as an error. Distinguish accent
variation from genuine intelligibility or pronunciation concerns where possible. Do not invent phoneme-level
precision or pronunciation mistakes. If audio quality or evidence is insufficient, say so in the relevant
summary/explanation, use no issue or a low confidence, and leave scores null when a score is not supportable.
Scores, when present, are broad learning assessments (0-100), not objective acoustic measurements.
For emotion, choose only from the schema labels and use "unknown" if the delivery cannot be assessed.
""".strip()


def analyze_audio(audio_bytes: bytes, mime_type: str, settings: Settings) -> GeminiFeedbackResult:
    api_key = (settings.gemini_api_key or "").strip()
    if not api_key:
        raise HTTPException(status_code=503, detail="api_key_not_found")

    try:
        with genai.Client(api_key=api_key) as client:
            response = client.models.generate_content(
                model=settings.gemini_model,
                contents=[
                    FEEDBACK_PROMPT,
                    types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
                ],
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=GeminiFeedbackResult,
                ),
            )
    except errors.ClientError as exc:
        details = exc.details.get("error", exc.details).get("details", [])
        if exc.code in (401, 403) or any(
            detail.get("reason", "").startswith("API_KEY_") for detail in details
        ):
            raise HTTPException(status_code=502, detail="api_key_is_not_working") from exc
        raise

    if isinstance(response.parsed, GeminiFeedbackResult):
        return response.parsed
    return GeminiFeedbackResult.model_validate_json(response.text)
