# How Our Presence Service Stores WebSocket Connections

Our FastAPI Presence Service uses **one nested Python dictionary** in memory to track online users and their WebSocket connections.

```python
self.connections: dict[str, dict[str, WebSocket]] = {}
```

## 1. Understanding the structure

The dictionary has two levels:

- **Outer dictionary:** `user_id` → that user's connections.
- **Inner dictionary:** `connection_id` → the corresponding FastAPI `WebSocket` object.

Example (the `websocket_A` values represent actual WebSocket objects, not strings):

```python
self.connections = {
    "user123": {
        "connection_A": websocket_A,
        "connection_B": websocket_B,
    },
    "user456": {
        "connection_C": websocket_C,
    },
}
```

Here, **2 users are online**, but there are **3 active connections**. User `123` has two connections, perhaps from two browser tabs.

## 2. Why a nested dictionary?

One user can connect from multiple tabs, browsers, or devices. If we used:

```python
self.connections: dict[str, WebSocket] = {}
```

a second connection from the same user would overwrite the first. The nested dictionary keeps them separate.

## 3. What happens when a user connects?

```python
def connect(self, user_id: str, websocket: WebSocket) -> str:
    connection_id = str(uuid4())

    if user_id not in self.connections:
        self.connections[user_id] = {}

    self.connections[user_id][connection_id] = websocket
    return connection_id
```

1. Generate a unique ID for this connection.
2. Create an empty inner dictionary if the user is new.
3. Store the WebSocket object under that connection ID.
4. Return the connection ID so the router can remove **that exact connection** later.

**Note:** `connect()` only records the socket. The WebSocket router must first accept it with `await websocket.accept()`.

## 4. What happens when a connection closes?

```python
def disconnect(self, user_id: str, connection_id: str) -> None:
    user_connections = self.connections.get(user_id)
    if user_connections is None:
        return

    user_connections.pop(connection_id, None)

    if not user_connections:
        del self.connections[user_id]
```

Suppose the dictionary starts as:

```python
{"user123": {"A": websocket_A, "B": websocket_B}}
```

- Closing connection **A** leaves `{"user123": {"B": websocket_B}}`. The user is **still online**.
- Closing connection **B** leaves no connections. The manager removes `user123` entirely, so the user becomes **offline**.

The WebSocket router is responsible for detecting disconnects and calling `disconnect()`.

