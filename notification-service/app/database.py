from contextlib import asynccontextmanager
from pathlib import Path

import asyncpg
from pydantic_settings import BaseSettings, SettingsConfigDict


class DatabaseSettings(BaseSettings):
    DATABASE_URL: str

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[1] / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@asynccontextmanager
async def database_pool():
    settings = DatabaseSettings()
    pool = await asyncpg.create_pool(settings.DATABASE_URL, min_size=1, max_size=5)
    try:
        yield pool
    finally:
        await pool.close()
