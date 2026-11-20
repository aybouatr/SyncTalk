from typing import Literal
from uuid import UUID

from pydantic import AwareDatetime, BaseModel, Field


class Notification(BaseModel):
    id: int | None = None
    user_id: int = Field(gt=0)
    type: Literal[
        "partnerWannaSchedulePractice",
        "partnerWannaPracticeNow",
        "sessionReminder",
        "sessionReady",
        "sessionMissed",
        "scheduledPracticeAccepted",
        "scheduledPracticeDeclined",
        "partnerCancledPractice",
        "CallAccepted",
        "CallCancelled",
        "CallDeclined",
    ]
    title: str
    description: str
    created_at: AwareDatetime
    read: bool = False
    callerId: int | None = None
    roomId: str | None = None
    session_id: UUID | None = None
    enable_at: AwareDatetime | None = None