from fastapi import APIRouter, Request
from app.presence.models import Notification

router = APIRouter(prefix="/internal")


@router.get("/presence/{user_id}")
async def get_user_presence(user_id: str, request: Request):
    manager = request.app.state.presence_manager

    return {
        "user_id": user_id,
        "online": manager.is_online(user_id)
    }


@router.post("/notifications/send")
async def send_notification(notification: Notification, request: Request):
    manager = request.app.state.presence_manager

    sent_count = await manager.send_to_user(
        str(notification.user_id),
        notification.model_dump(mode="json", by_alias=True),
    )

    return {
        "user_id": notification.user_id,
        "sent_count": sent_count,
    }