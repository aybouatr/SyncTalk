from fastapi import APIRouter

from app.models.notification import Notification
from app.services.presence_client import send_to_presence


router = APIRouter()


@router.post("/notifications")
async def create_notification(notification: Notification):
    result = await send_to_presence(notification)

    return result