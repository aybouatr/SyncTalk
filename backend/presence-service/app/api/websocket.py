
from fastapi import APIRouter, WebSocket, WebSocketDisconnect


router = APIRouter()


@router.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str) -> None:

    manager = websocket.app.state.presence_manager

    await websocket.accept()

    was_online = manager.is_online(user_id)
    connection_id = manager.connect(user_id, websocket)

    try:
        if not was_online:
            await manager.notify_partners_presence(user_id, is_online=True)

        while True:
            await websocket.receive_text()

    except WebSocketDisconnect:
        pass

    finally:
        manager.disconnect(user_id, connection_id)

        if not manager.is_online(user_id):
            await manager.notify_partners_presence(user_id, is_online=False)
