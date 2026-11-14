from fastapi import FastAPI

from app.api.notifications import router as notification_router


app = FastAPI(
    title="Notification Service",
    description="Microservice for forwarding notifications to online users",
    version="1.0.0"
)


app.include_router(notification_router)