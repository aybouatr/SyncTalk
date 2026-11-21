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
Evaluate only speech in the supplied target language.

The audio has passed a separate preflight check for intelligible speech and a predominant target language.
Return the requested JSON only. Transcribe clearly audible words and mark unclear portions as
[unintelligible]; do not invent words or complete missing speech from context.

For assessable speech, transcribe the words actually heard. Evaluate only the target-language portions:
- pronunciation feedback based on audible target-language speech: intelligibility, articulation, accent quality, stress,
  rhythm, intonation, and unclear words;
- grammar feedback on target-language words and phrases, with only meaningful corrections;
- observable vocal delivery/tone during target-language speech, not a psychological or medical diagnosis.

Preserve all intelligible words in their original languages in the transcript. Exclude words and phrases
in other languages from pronunciation and grammar scores, issues, corrections, and practice advice.
Do not penalize or reward switching languages, and do not treat other-language words as target-language
mistakes. Do not invent missing target-language words where another language was spoken.
In grammar.corrected_text, correct only target-language portions and preserve other-language portions
unchanged; do not translate them. If there is too little target-language speech to assess a score, use null.
Write all feedback, summaries, explanations, and advice in the target language. Keep the emotion "primary"
value exactly as one of the schema's English enum labels.

Include accent quality in pronunciation.score, not only in the written feedback. Assess how accurately and
naturally the speaker produces the target language's sounds, word stress, rhythm, linking, and intonation.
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


def _handle_stream_client_error(exc: errors.ClientError) -> None:
    details = exc.details.get("error", exc.details).get("details", [])
    if exc.code in (401, 403) or any(
        detail.get("reason", "").startswith("API_KEY_") for detail in details
    ):
        raise HTTPException(
            status_code=502, detail=AI_SERVICE_UNAVAILABLE_MESSAGE
        ) from exc


def stream_audio(
    audio_bytes: bytes, mime_type: str, settings: Settings, target_language: str
) -> Iterator[str]:
    """Yield pieces of Gemini's JSON response as they arrive."""
    api_key = (settings.gemini_api_key or "").strip()

    try:
        with genai.Client(api_key=api_key) as client:
            stream = client.models.generate_content_stream(
                model=settings.gemini_model,
                contents=[
                    FEEDBACK_PROMPT,
                    f"Target language: {target_language}",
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
