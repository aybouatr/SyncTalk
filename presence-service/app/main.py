from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.websocket import router as websocket_router
from app.api.internal import router as internal_router
from app.api.health import router as health_router
from app.presence.manager import PresenceManager


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize shared in-memory presence state
    app.state.presence_manager = PresenceManager()

    print("Presence Service started")

    yield

    # Application shutdown
    print("Presence Service stopped")


app = FastAPI(
    title="Presence Service",
    description="WebSocket service for tracking online users",
    version="1.0.0",
    lifespan=lifespan,
)

# Register routes
app.include_router(websocket_router)
app.include_router(internal_router)
app.include_router(health_router)