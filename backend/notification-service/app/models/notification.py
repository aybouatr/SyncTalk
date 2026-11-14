from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class Notification(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)

    user_id: int
    type: Literal[
        "partnerWannaSchedulePractice",
        "partnerWannaPracticeNow",
        "sessionReminder",
        "CallAccepted",
        "CallDeclined",
    ]
    title: str
    description: str
    read: bool = False
    caller_id: int | None = None
    room_id: str | None = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))