import logging
from uuid import uuid4

import httpx
from fastapi import WebSocket

from app.presence.partners import get_partner_ids


logger = logging.getLogger(__name__)


class PresenceManager:
    def __init__(self) -> None:
        self.connections: dict[str, dict[str, WebSocket]] = {}

    async def send_to_user(self, user_id: str, notification: dict) -> int:
        user_connections = self.connections.get(user_id)

        if not user_connections:
            return 0

        sent_count = 0

        for websocket in list(user_connections.values()):
            try:
                await websocket.send_json(notification)
                sent_count += 1
            except Exception:
                logger.warning("Failed to send to a connection for user %s", user_id, exc_info=True)

        return sent_count

    async def notify_partners_presence(self, user_id: str, is_online: bool) -> None:
        if self.is_online(user_id) != is_online:
            return

        try:
            changed_user_id = int(user_id)
            partner_ids = await get_partner_ids(user_id)
        except (httpx.HTTPError, ValueError):
            logger.warning("Could not fetch partners for user %s", user_id, exc_info=True)
            return

        event = {
            "type": "presence:update",
            "user_id": changed_user_id,
            "is_online": is_online,
        }

        for partner_id in partner_ids:
            # Stop if the state changed while fetching partners or sending events.
            if self.is_online(user_id) != is_online:
                return

            await self.send_to_user(str(partner_id), event)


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
