# Notification Service

A lightweight, asynchronous notification microservice built with **FastAPI** for the `ft_transcendence` project.

The Notification Service receives notification requests from other backend services and forwards them to the **Presence Service**, which delivers notifications to connected users through WebSockets.

The service is designed to be simple, with no database, message broker, or notification persistence.

## 1. Overview

The Notification Service is responsible for:

- Receiving notification requests through an HTTP API.
- Validating incoming notification data using Pydantic.
- Forwarding valid notifications to the Presence Service using HTTPX.
- Returning the delivery result provided by the Presence Service.

It does **not** manage WebSocket connections directly. That responsibility belongs to the Presence Service.

### How It Works

```text
       Other Backend Services
                 |
                 | POST /notifications
                 v
       +----------------------+
       | Notification Service |
       |       FastAPI        |
       +----------------------+
                 |
                 | HTTP POST
                 | /internal/notifications/send
                 v
       +----------------------+
       |   Presence Service   |
       |       FastAPI        |
       +----------------------+
                 |
                 | WebSocket
                 v
       +----------------------+
       |   Connected Users    |
       +----------------------+
```

**If the user is online:** The Presence Service sends the notification to all their active WebSocket connections.

**If the user is offline:** The Presence Service returns a delivery count of `0`, and the notification is discarded.

## 2. API Documentation

### POST `/notifications`

Receives a notification and forwards it to the Presence Service.

**Request body:**

```json
{
  "user_id": "alice",
  "type": "sessionReminder",
  "title": "Session reminder",
  "description": "Your session with Jane starts in 30 minutes.",
  "created_at": "2026-11-10T14:00:00Z",
  "read": false
}
```

### Request Fields

| Field | Type | Required | Description |
|---|---|---|---|
| `user_id` | string | Yes | Identifier of the recipient |
| `type` | string | Yes | One of the three notification types listed below |
| `title` | string | Yes | Short notification heading |
| `description` | string | Yes | Notification message |
| `created_at` | datetime | Yes | Creation timestamp supplied by the caller, serialized as an ISO 8601 string |
| `read` | boolean | No | Read status; defaults to `false` when omitted |

The `type` field accepts only these exact, case-sensitive values:

- `partnerWannaSchedulePractice`
- `partnerWannaPracticeNow`
- `sessionReminder`

Missing required fields or an unsupported `type` result in an HTTP `422` validation response.

Callers must send `title` and `description` in place of the old `text` field. The recipient ID remains a string, and the timestamp key is `created_at`.

All validated notification fields are forwarded to the Presence Service, including `read` when it defaults to `false`. This service does not store notifications or provide an endpoint to mark them as read.

**Successful response:**

```json
{
  "user_id": "alice",
  "sent_count": 2
}
```

### Response Fields

| Field | Description |
|---|---|
| `user_id` | Identifier of the recipient |
| `sent_count` | Number of successful server-side WebSocket send operations reported by the Presence Service |

A `sent_count` of `2` means the Presence Service sent the notification over two WebSocket connections.

If the user is offline, the response is:

```json
{
  "user_id": "alice",
  "sent_count": 0
}
```
