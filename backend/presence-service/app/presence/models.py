from datetime import datetime
from typing import Literal

from pydantic import BaseModel


class Notification(BaseModel):
    id: int | None = None
    user_id: str
    type: Literal[
        "partnerWannaSchedulePractice",
        "partnerWannaPracticeNow",
        "sessionReminder",
        "scheduledPracticeAccepted",
        "scheduledPracticeDeclined",
        "CallAccepted",
        "CallDeclined"
    ]
    title: str
    description: str
    created_at: datetime
    read: bool = False
    callerId: int | None = None
    roomId: str | None = None
