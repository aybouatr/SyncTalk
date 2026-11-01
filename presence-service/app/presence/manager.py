from uuid import uuid4
from fastapi import WebSocket


class PresenceManager:

    def __init__(self) -> None:
        self.connections: dict[str, dict[str, WebSocket]] = {}

    def connect(self, user_id: str, websocket: WebSocket) -> str:
        connection_id = str(uuid4())

        if user_id not in self.connections:
            self.connections[user_id] = {}

        self.connections[user_id][connection_id] = websocket

        return connection_id

    def disconnect(self, user_id: str, connection_id: str) -> None:
        user_connections = self.connections.get(user_id)

        if not user_connections:
            return

        user_connections.pop(connection_id, None)

        if not user_connections:
            self.connections.pop(user_id, None)

    def is_online(self, user_id: str) -> bool:
        return user_id in self.connections

 