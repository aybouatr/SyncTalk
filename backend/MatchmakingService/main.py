"""HTTP interface for the matching and session services."""
from datetime import datetime, timezone
from typing import Annotated
from uuid import UUID

from fastapi import FastAPI, HTTPException, Response, status
from pydantic import BaseModel, ConfigDict, Field

from matching import QueuedStudent
from sessions import MatchSession, MatchmakingService
from signaling import SignalingError, SignalingOffline, notify_match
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
    if session is None:
        return {"status": "waiting"}
    return {"status": "matched" if store.is_ready(session.session_id) else "pending"}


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
        with session.notification_lock:
            if store.get_session(session.session_id) is None:
                raise HTTPException(409, "Match ended; request a new match")
            if not store.is_ready(session.session_id):
                try:
                    notify_match(session)
                except SignalingOffline as error:
                    store.end_session(session.session_id, student.student_id)
                    raise HTTPException(409, "One or both students offline; reconnect to Signaling and request a new match") from error
                except SignalingError as error:
                    raise HTTPException(503, "Signaling unavailable; retry POST /matches with the same student to resume the pending match") from error
                store.mark_ready(session.session_id)
    return match_response(session)


@app.get("/matches/{student_id}")
def match_status(student_id: Annotated[int, Field(gt=0)]):
    try:
        return match_response(store.status(student_id))
    except KeyError as error:
        raise HTTPException(404, "Student has no queue entry or active session") from error


@app.delete("/matches/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel_match(student_id: Annotated[int, Field(gt=0)]):
    try:
        store.cancel(student_id)
    except KeyError:
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except ValueError as error:
        raise HTTPException(409, str(error)) from error
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.get("/sessions/{session_id}")
def get_session(session_id: UUID):
    session = store.get_session(session_id)
    if session is None:
        raise HTTPException(404, "Session not found")
    return match_response(session)


@app.post("/sessions/{session_id}/end", status_code=status.HTTP_204_NO_CONTENT)
def end_session(session_id: UUID, request: StudentRequest):
    try:
        store.end_session(session_id, request.student_id)
    except KeyError:
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except PermissionError as error:
        raise HTTPException(403, str(error)) from error
    return Response(status_code=status.HTTP_204_NO_CONTENT)
