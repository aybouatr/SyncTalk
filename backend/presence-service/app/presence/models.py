from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel


class Notification(BaseModel):
    id: int | None = None
    user_id: str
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
        "CallDeclined"
    ]
    title: str
    description: str
    created_at: datetime
    read: bool = False
    callerId: int | None = None
    roomId: str | None = None
    session_id: UUID | None = None
    enable_at: datetime | None = None
