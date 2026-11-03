from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    SERVICE_NAME: str = "presence-service"
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    WS_PING_INTERVAL: int = 20
    WS_PING_TIMEOUT: int = 20

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[2] / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()