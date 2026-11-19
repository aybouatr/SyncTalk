from typing import Literal

from pydantic import AwareDatetime, BaseModel, Field


class Notification(BaseModel):
    id: int | None = None
    user_id: int = Field(gt=0)
    type: Literal[
        "partnerWannaSchedulePractice",
        "partnerWannaPracticeNow",
        "scheduledPracticeAccepted",
        "scheduledPracticeDeclined",
        "sessionReminder",
        "CallAccepted",
        "CallDeclined",
    ]
    title: str
    description: str
    created_at: AwareDatetime
    read: bool = False
    callerId: int | None = None
    roomId: str | None = None