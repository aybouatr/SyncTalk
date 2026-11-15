"""In-memory queue and sessions for a single service process."""
from dataclasses import replace
from threading import Lock
from uuid import UUID

from matching import QueuedStudent
from sessions import MatchSession


class MemoryMatchStore:
    def __init__(self, students=()):
        self.waiting = {student.student_id: student for student in students}
        self.active: dict[int, MatchSession] = {}
        self.sessions: dict[UUID, MatchSession] = {}
        self.ready: set[UUID] = set()
        self.lock = Lock()

    def join(self, student: QueuedStudent) -> None:
        with self.lock:
            if student.student_id in self.active:
                return
            existing = self.waiting.get(student.student_id)
            if existing is not None:
                if replace(student, joined_at=existing.joined_at) != existing:
                    raise ValueError("Cancel the pending match before changing the profile")
                return
            self.waiting[student.student_id] = student

    def active_session(self, student_id: int) -> MatchSession | None:
        with self.lock:
            return self.active.get(student_id)

    def waiting_students(self) -> list[QueuedStudent]:
        with self.lock:
            return list(self.waiting.values())

    def claim_and_store(self, first, second, session) -> bool:
        with self.lock:
            for student in (first, second):
                if (self.waiting.get(student.student_id) != student
                        or student.student_id in self.active):
                    return False
            self.sessions[session.session_id] = session
            for student in (first, second):
                del self.waiting[student.student_id]
                self.active[student.student_id] = session
            return True

    def status(self, student_id: int) -> MatchSession | None:
        with self.lock:
            if student_id in self.active:
                return self.active[student_id]
            if student_id in self.waiting:
                return None
            raise KeyError(student_id)

    def cancel(self, student_id: int) -> None:
        with self.lock:
            if student_id in self.active:
                raise ValueError("Match already created; end the session instead")
            if student_id not in self.waiting:
                raise KeyError(student_id)
            del self.waiting[student_id]

    def get_session(self, session_id: UUID) -> MatchSession | None:
        with self.lock:
            return self.sessions.get(session_id)

    def is_ready(self, session_id: UUID) -> bool:
        with self.lock:
            return session_id in self.ready

    def mark_ready(self, session_id: UUID) -> None:
        with self.lock:
            if session_id in self.sessions:
                self.ready.add(session_id)

    def end_session(self, session_id: UUID, student_id: int) -> None:
        with self.lock:
            session = self.sessions.get(session_id)
            if session is None:
                raise KeyError(session_id)
            if student_id not in session.student_ids_:
                raise PermissionError("Student is not a session participant")
            for participant in session.student_ids_:
                del self.active[participant]
            del self.sessions[session_id]
            self.ready.discard(session_id)
