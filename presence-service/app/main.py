
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.core.config import settings
from app.presence.manager import PresenceManager

from app.api.websocket import router as websocket_router
from app.api.internal import router as internal_router
from app.api.health import router as health_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create one shared PresenceManager at startup
    app.state.presence_manager = PresenceManager()

    print("Presence Service started")

    yield

    # Execute during normal application shutdown
    print("Presence Service stopped")


app = FastAPI(
    title=settings.SERVICE_NAME,
    description="WebSocket service for tracking online users",
    version="1.0.0",
    lifespan=lifespan
)

# Register application routes
app.include_router(websocket_router)
app.include_router(internal_router)
app.include_router(health_router)
