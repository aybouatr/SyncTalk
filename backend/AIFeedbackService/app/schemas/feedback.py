from typing import Literal

from pydantic import BaseModel, Field


class PronunciationIssue(BaseModel):
    word: str | None = Field(default=None, description="Word or phrase heard in the audio.")
    issue: str = Field(description="Observed intelligibility, articulation, stress, or rhythm concern.")
    feedback: str = Field(description="Constructive, cautious practice advice.")
    confidence: float | None = Field(default=None, ge=0, le=1)


class PronunciationFeedback(BaseModel):
    score: int | None = Field(default=None, ge=0, le=100)
    summary: str
    issues: list[PronunciationIssue] = Field(default_factory=list)


class GrammarIssue(BaseModel):
    original: str
    corrected: str
    explanation: str


class GrammarFeedback(BaseModel):
    score: int | None = Field(default=None, ge=0, le=100)
    corrected_text: str | None = None
    issues: list[GrammarIssue] = Field(default_factory=list)


class EmotionFeedback(BaseModel):
    primary: Literal[
        "neutral", "happy", "sad", "excited", "frustrated", "nervous", "calm", "uncertain", "unknown"
    ]
    confidence: float | None = Field(default=None, ge=0, le=1)
    explanation: str


class GeminiFeedbackResult(BaseModel):
    """The model-owned portion of a feedback response."""

    transcript: str | None = None
    pronunciation: PronunciationFeedback
    grammar: GrammarFeedback
    emotion: EmotionFeedback


class ProcessingInfo(BaseModel):
    duration_ms: int = Field(ge=0)
    model: str


class FeedbackResponse(GeminiFeedbackResult):
    request_id: str
    processing: ProcessingInfo


class HealthResponse(BaseModel):
    status: Literal["ok"]


class ErrorResponse(BaseModel):
    detail: str
