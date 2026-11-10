import logging

from fastapi import FastAPI

from app.api.feedback import router as feedback_router
from app.schemas.feedback import HealthResponse

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")

app = FastAPI(title="AI Speech Feedback API", version="0.1.0")
app.include_router(feedback_router)


@app.get("/health", response_model=HealthResponse, tags=["health"])
async def health() -> HealthResponse:
    return HealthResponse(status="ok")
