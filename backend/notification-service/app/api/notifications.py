from fastapi import APIRouter, HTTPException, Request

from app.models.notification import Notification
from app.services.presence_client import send_to_presence


router = APIRouter()


@router.post("/notifications")
async def create_notification(notification: Notification, request: Request):
    notification_id = await request.app.state.pool.fetchval(
        """
        INSERT INTO notification
            (userid, type, title, description, created_at, read, "callerId")
        VALUES ($1, $2, $3, $4, $5, FALSE, $6)
        RETURNING id
        """,
        notification.user_id,
        notification.type,
        notification.title,
        notification.description,
        notification.created_at,
        notification.callerId,
    )
    notification = notification.model_copy(update={"id": notification_id, "read": False})
    result = await send_to_presence(notification)

    return result


@router.get("/users/{user_id}/notifications", response_model=list[Notification])
async def get_notifications(user_id: int, request: Request):
    rows = await request.app.state.pool.fetch(
        """
        SELECT id, userid AS user_id, type, title, description,
               created_at, read, "callerId"
        FROM notification
        WHERE userid = $1
        ORDER BY created_at DESC, id DESC
        """,
        user_id,
    )
    return [dict(row) for row in rows]


@router.patch("/users/{user_id}/notifications/{notification_id}/read", response_model=Notification)
async def mark_notification_read(user_id: int, notification_id: int, request: Request):
    row = await request.app.state.pool.fetchrow(
        """
        UPDATE notification
        SET read = TRUE
        WHERE userid = $1 AND id = $2
        RETURNING id, userid AS user_id, type, title, description,
                  created_at, read, "callerId"
        """,
        user_id,
        notification_id,
    )
    if row is None:
        raise HTTPException(status_code=404, detail="Notification not found")
    return dict(row)
