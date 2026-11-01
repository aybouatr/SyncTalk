
from fastapi import APIRouter, Request

router = APIRouter(prefix="/internal")


@router.get("/presence/{user_id}")
def get_user_presence(user_id: str, request: Request):
    manager = request.app.state.presence_manager

    return {
        "user_id": user_id,
        "online": manager.is_online(user_id)
    }