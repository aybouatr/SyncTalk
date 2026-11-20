from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_session
from app.models.notification import Notification
from app.models.notification_db import NotificationDB
from app.services.presence_client import send_to_presence


router = APIRouter()


@router.post("/notifications")
async def create_notification(
    notification: Notification, session: AsyncSession = Depends(get_session)
):
    record = NotificationDB(
        user_id=notification.user_id,
        type=notification.type,
        title=notification.title,
        description=notification.description,
        created_at=notification.created_at,
        read=False,
        callerId=notification.callerId,
        session_id=notification.session_id, # MUST BE ADDED TO DATABASE
    )
    async with session.begin():
        session.add(record)

    notification = notification.model_copy(
        update={"id": record.id, "read": False}
    )
    result = await send_to_presence(notification)

    return result


@router.get("/users/{user_id}/notifications", response_model=list[Notification])
async def get_notifications(user_id: int, session: AsyncSession = Depends(get_session)):
    records = await session.scalars(
        select(NotificationDB)
        .where(NotificationDB.user_id == user_id)
        .order_by(NotificationDB.created_at.desc(), NotificationDB.id.desc())
    )
    return [Notification.model_validate(record, from_attributes=True) for record in records]


@router.patch("/users/{user_id}/notifications/{notification_id}/read", response_model=Notification)
async def mark_notification_read(
    user_id: int, notification_id: int, session: AsyncSession = Depends(get_session)
):
    async with session.begin():
        record = await session.scalar(
            select(NotificationDB).where(
                NotificationDB.user_id == user_id,
                NotificationDB.id == notification_id,
            )
        )
        if record is None:
            raise HTTPException(status_code=404, detail="Notification not found")
        record.read = True
    return Notification.model_validate(record, from_attributes=True)
