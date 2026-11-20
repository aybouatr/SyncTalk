from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Request
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine


class DatabaseSettings(BaseSettings):
    DATABASE_URL: str

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[1] / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@asynccontextmanager
async def database_sessions():
    settings = DatabaseSettings()
    url = make_url(settings.DATABASE_URL).set(drivername="postgresql+asyncpg")
    engine = create_async_engine(url, pool_size=5, max_overflow=0)
    try:
        yield async_sessionmaker(engine, expire_on_commit=False)
    finally:
        await engine.dispose()


async def get_session(request: Request):
    async with request.app.state.session_factory() as session:
        yield session
