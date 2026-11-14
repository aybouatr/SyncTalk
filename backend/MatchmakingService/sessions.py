from dataclasses import dataclass, field
from threading import Lock
from typing import Protocol
from uuid import UUID, uuid4

from matching import QueuedStudent, find_match


@dataclass(frozen=True)
class MatchSession:
    session_id: UUID
    student_ids_: tuple[int, int]
    notification_lock: Lock = field(default_factory=Lock, compare=False, repr=False)

    def to_dict(self) -> dict:
        return {
            "session_id": str(self.session_id),
            "student_ids_": list(self.student_ids_),
        }


class MatchStore(Protocol):
    def active_session(self, student_id: int) -> MatchSession | None: ...

    def waiting_students(self) -> list[QueuedStudent]: ...

    def claim_and_store(
        self, first: QueuedStudent, second: QueuedStudent, session: MatchSession
    ) -> bool: ...


class MatchmakingService:
    def __init__(self, store: MatchStore):
        self.store = store

    def match_for(self, student_id: int) -> MatchSession | None:
        if type(student_id) is not int or student_id <= 0:
            raise ValueError("student_id must be a positive integer")
        existing = self.store.active_session(student_id)
        if existing is not None:
            return existing

        queue = self.store.waiting_students()
        requester = next((student for student in queue if student.student_id == student_id), None)
        if requester is None:
            existing = self.store.active_session(student_id)
            if existing is not None:
                return existing
            raise ValueError("Student is not in the waiting queue")

        partner = find_match(student_id, queue)
        if partner is None:
            return self.store.active_session(student_id)

        session = MatchSession(uuid4(), (student_id, partner.student_id))
        if self.store.claim_and_store(requester, partner, session):
            return session
        return self.store.active_session(student_id)
