from datetime import datetime
from typing import Literal

from pydantic import BaseModel


class Notification(BaseModel):
    user_id: str
    type: Literal[
        "partnerWannaSchedulePractice",
        "partnerWannaPracticeNow",
        "sessionReminder",
    ]
    title: str
    description: str
    created_at: datetime
    read: bool = False
