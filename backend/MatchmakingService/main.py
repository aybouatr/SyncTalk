"""HTTP interface for the matching and session services."""
from datetime import datetime, timezone
from typing import Annotated
from uuid import UUID

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from matching import QueuedStudent
from sessions import MatchSession, MatchmakingService
from signaling import SignalingError, notify_match
from store import MemoryMatchStore

StudentId = Annotated[int, Field(strict=True, gt=0)]


class StudentRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    student_id: StudentId


class MatchRequest(StudentRequest):
    target_language: str = Field(min_length=1, max_length=100)
    level_rank: int = Field(strict=True, ge=0)
    interests: set[Annotated[str, Field(min_length=1, max_length=100)]] = Field(
        default_factory=set, max_length=100
    )
    recent_partner_ids: set[StudentId] = Field(default_factory=set, max_length=1000)


app = FastAPI(title="Matchmaking Service")
store = MemoryMatchStore()
service = MatchmakingService(store)


def match_response(session: MatchSession | None) -> dict:
    return {"status": "waiting" if session is None else "matched"}


@app.get("/health")
def health():
    return {"state": "ok", "storage": "memory"}


@app.post("/matches")
def create_match(request: MatchRequest):
    try:
        student = QueuedStudent(
            **request.model_dump(), joined_at=datetime.now(timezone.utc)
        )
    except ValueError as error:
        raise HTTPException(422, str(error)) from error
    try:
        store.join(student)
        session = service.match_for(student.student_id)
    except ValueError as error:
        raise HTTPException(409, str(error)) from error
    if session is not None:
        try:
            notify_match(session)
        except SignalingError as error:
            raise HTTPException(503, "Signaling service unavailable") from error
    return match_response(session)


@app.get("/matches/{student_id}")
def match_status(student_id: Annotated[int, Field(gt=0)]):
    try:
        return match_response(store.status(student_id))
    except KeyError as error:
        raise HTTPException(404, "Student has no queue entry or active session") from error


@app.delete("/matches/{student_id}")
def cancel_match(student_id: Annotated[int, Field(gt=0)]):
    try:
        store.cancel(student_id)
    except KeyError as error:
        raise HTTPException(404, "No pending match") from error
    except ValueError as error:
        raise HTTPException(409, str(error)) from error
    return {"status": "cancelled", "student_id": student_id}


@app.get("/sessions/{session_id}")
def get_session(session_id: UUID):
    session = store.get_session(session_id)
    if session is None:
        raise HTTPException(404, "Session not found")
    return match_response(session)


@app.post("/sessions/{session_id}/end")
def end_session(session_id: UUID, request: StudentRequest):
    try:
        store.end_session(session_id, request.student_id)
    except KeyError as error:
        raise HTTPException(404, "Session not found") from error
    except PermissionError as error:
        raise HTTPException(403, str(error)) from error
    return {"status": "ended", "session_id": str(session_id)}
