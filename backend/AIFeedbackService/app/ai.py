from collections.abc import Iterator

from fastapi import HTTPException
from google import genai
from google.genai import errors, types

from app.config import Settings
from app.schemas import GeminiFeedbackResult


AI_SERVICE_UNAVAILABLE_MESSAGE = "AI Service is unavailable right now."


FEEDBACK_PROMPT = """
You are a supportive spoken-language coach. Analyze the attached ORIGINAL AUDIO recording directly.
Listen to how the speaker actually speaks; do not base pronunciation feedback solely on the transcript.

Return the requested JSON only. Before transcribing or scoring, determine whether the recording contains
audible, intelligible speech. Never invent words, sentences, filler words, or conversations from silence,
background noise, breathing, music, or unintelligible audio. Do not complete missing speech from context.

If there is no intelligible speech or the recording cannot be assessed, return transcript: null,
pronunciation.score: null, pronunciation.issues: [], grammar.score: null, grammar.corrected_text: null,
grammar.issues: [], emotion.primary: "unknown", and emotion.confidence: null. In pronunciation.summary
and emotion.explanation, briefly explain that no intelligible speech could be assessed. Use English for
these messages if the spoken language cannot be identified. Do not generate practice advice or corrections
in this case. This rule takes priority over all transcription, language, accent, and scoring instructions below.

If only part of the speech is intelligible, transcribe only clearly audible words and mark unclear portions
as [unintelligible]; do not guess. Assess only what the audio supports and leave each unsupported score null.

For assessable speech, transcribe the words actually heard. Then provide:
- pronunciation feedback based on audible speech: intelligibility, articulation, accent quality, stress,
  rhythm, intonation, and unclear words;
- grammar feedback based on the spoken utterance, with only meaningful corrections;
- observable vocal delivery/tone, not a psychological or medical diagnosis.

Detect the language the speaker uses from the audio; do not assume English. Write the transcript in the
language(s) actually spoken, and write all user-facing feedback, summaries, explanations, corrections, and
advice in the predominant spoken language. For code-switching, preserve each language in the transcript and
use the predominant language for feedback. Keep the emotion "primary" value exactly as one of the schema's
English enum labels.

Include accent quality in pronunciation.score, not only in the written feedback. Assess how accurately and
naturally the speaker produces the spoken language's sounds, word stress, rhythm, linking, and intonation.
Clear, accurate sounds and natural prosody should raise the score; audible difficulties with these features
should lower it, even when the words remain understandable. Balance these observations with overall
intelligibility; an understandable recording does not automatically deserve a near-perfect score.
In pronunciation.summary, describe the accent's strengths and areas to improve and explain their effect on
the score. Put specific audible concerns and practical exercises in pronunciation.issues.

Be constructive and concise. Evaluate accent quality as pronunciation skill, not the speaker's identity or
the prestige of a regional accent. Accept established regional and dialect pronunciations as valid; do not
require imitation of one native accent. Do not invent phoneme-level precision or pronunciation mistakes.
If audio quality or evidence is insufficient, say so in the relevant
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


def _handle_stream_client_error(exc: errors.ClientError) -> None:
    details = exc.details.get("error", exc.details).get("details", [])
    if exc.code in (401, 403) or any(
        detail.get("reason", "").startswith("API_KEY_") for detail in details
    ):
        raise HTTPException(
            status_code=502, detail=AI_SERVICE_UNAVAILABLE_MESSAGE
        ) from exc


def stream_audio(audio_bytes: bytes, mime_type: str, settings: Settings) -> Iterator[str]:
    """Yield pieces of Gemini's JSON response as they arrive."""
    api_key = (settings.gemini_api_key or "").strip()

    try:
        with genai.Client(api_key=api_key) as client:
            stream = client.models.generate_content_stream(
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
            for chunk in stream:
                if chunk.text:
                    yield chunk.text
    except errors.ClientError as exc:
        _handle_stream_client_error(exc)
        raise
