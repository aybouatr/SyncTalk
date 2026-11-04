from collections.abc import Iterable
from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class QueuedStudent:
    student_id: int
    target_language: str
    level_rank: int
    interests: frozenset[str]
    joined_at: datetime
    recent_partner_ids: frozenset[int] = frozenset()

    def __post_init__(self) -> None:
        if type(self.student_id) is not int or self.student_id <= 0:
            raise ValueError("student_id must be a positive integer")
        if type(self.level_rank) is not int or self.level_rank < 0:
            raise ValueError("level_rank must be a nonnegative integer")
        if not isinstance(self.target_language, str) or not self.target_language.strip():
            raise ValueError("target_language must be a nonempty string")
        if not isinstance(self.joined_at, datetime) or self.joined_at.utcoffset() is None:
            raise ValueError("joined_at must be a timezone-aware datetime")
        if isinstance(self.interests, str):
            raise ValueError("interests must be a collection of strings")
        interests = frozenset(self.interests)
        if any(not isinstance(value, str) or not value.strip() for value in interests):
            raise ValueError("interests must contain nonempty strings")
        recent_ids = frozenset(self.recent_partner_ids)
        if any(type(value) is not int or value <= 0 for value in recent_ids):
            raise ValueError("recent_partner_ids must contain positive integers")
        object.__setattr__(self, "target_language", self.target_language.strip().casefold())
        object.__setattr__(self, "interests", frozenset(value.strip().casefold() for value in interests))
        object.__setattr__(self, "recent_partner_ids", recent_ids)


def _queue_snapshot(queue: Iterable[QueuedStudent]) -> dict[int, QueuedStudent]:
    students: dict[int, QueuedStudent] = {}
    for student in queue:
        if student.student_id in students:
            raise ValueError(f"Duplicate queued student: {student.student_id}")
        students[student.student_id] = student
    return students


def eligible_candidates(
    student: QueuedStudent, candidates: Iterable[QueuedStudent]
) -> list[QueuedStudent]:
    return [candidate for candidate in candidates
            if candidate.student_id != student.student_id
            and candidate.target_language == student.target_language]


def compatibility_score(student: QueuedStudent, candidate: QueuedStudent) -> int:
    if not eligible_candidates(student, [candidate]):
        raise ValueError("Cannot score an ineligible pair")
    level_gap = abs(student.level_rank - candidate.level_rank)
    shared_interests = len(student.interests & candidate.interests)
    recent_partner = (candidate.student_id in student.recent_partner_ids
                      or student.student_id in candidate.recent_partner_ids)
    return -10 * level_gap + 3 * shared_interests - 15 * recent_partner


def _best_partner(
    student: QueuedStudent, candidates: Iterable[QueuedStudent]
) -> QueuedStudent | None:
    return min(
        eligible_candidates(student, candidates),
        key=lambda candidate: (-compatibility_score(student, candidate),
                               candidate.joined_at, candidate.student_id),
        default=None,
    )


def find_match(student_id: int, queue: Iterable[QueuedStudent]) -> QueuedStudent | None:
    students = _queue_snapshot(queue)
    if student_id not in students:
        raise ValueError("Student is not in the waiting queue")
    return _best_partner(students[student_id], students.values())


def match_queue(queue: Iterable[QueuedStudent]) -> list[tuple[int, int]]:
    remaining = _queue_snapshot(queue)
    pairs: list[tuple[int, int]] = []
    ordered = sorted(remaining.values(), key=lambda student: (student.joined_at, student.student_id))
    for student in ordered:
        if student.student_id not in remaining:
            continue
        partner = _best_partner(student, remaining.values())
        if partner is not None:
            pairs.append((student.student_id, partner.student_id))
            del remaining[student.student_id]
            del remaining[partner.student_id]
    return pairs
