from datetime import datetime
from pydantic import BaseModel


class Notification(BaseModel):
    user_id: str
    text: str
    created_at: datetime