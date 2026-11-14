from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.notifications import router as notification_router
from app.database import database_pool


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with database_pool() as pool:
        app.state.pool = pool
        yield


app = FastAPI(
    title="Notification Service",
    description="Microservice for forwarding notifications to online users",
    version="1.0.0",
    lifespan=lifespan,
)


app.include_router(notification_router)
