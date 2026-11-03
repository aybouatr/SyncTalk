from fastapi import FastAPI

from app.core.config import settings
from app.presence.manager import PresenceManager

from app.api.websocket import router as websocket_router
from app.api.internal import router as internal_router
from app.api.health import router as health_router


app = FastAPI(
    title=settings.SERVICE_NAME,
    description="WebSocket service for tracking online users",
    version="1.0.0"
)


@app.on_event("startup")
async def startup():
    # Create our shared PresenceManager
    app.state.presence_manager = PresenceManager()

    print("Presence Service started")


@app.on_event("shutdown")
async def shutdown():
    print("Presence Service stopped")


app.include_router(websocket_router)
app.include_router(internal_router)
app.include_router(health_router)