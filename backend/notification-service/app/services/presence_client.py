from pathlib import Path

import httpx
from pydantic_settings import BaseSettings, SettingsConfigDict

from app.models.notification import Notification


class Settings(BaseSettings):
    PRESENCE_SERVICE_URL: str = "http://presence-service:8000"

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[2] / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()


async def send_to_presence(notification: Notification) -> dict:
    payload = notification.model_dump(mode="json")
    payload["user_id"] = str(notification.user_id)
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{settings.PRESENCE_SERVICE_URL}/internal/notifications/send",
            json=payload,
            timeout=5.0,
        )

        response.raise_for_status()

        return response.json()
