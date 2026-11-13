# Notification Service

A lightweight, asynchronous notification microservice built with **FastAPI** for the `ft_transcendence` project.

The Notification Service receives notification requests from other backend services and forwards them to the **Presence Service**, which delivers notifications to connected users through WebSockets.

The service saves each notification to PostgreSQL before attempting live delivery through Presence.

## 1. Overview

The Notification Service is responsible for:

- Receiving notification requests through an HTTP API.
- Validating incoming notification data using Pydantic.
- Saving notifications with a database-generated ID and `read = false`.
- Forwarding saved notifications to the Presence Service using HTTPX.
- Returning the saved ID and live delivery status.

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

**If the user is offline:** Presence returns a delivery count of `0`. The notification remains saved and unread.

**If Presence fails:** The notification remains saved. The API returns HTTP `201` with its ID and `delivery_status = "failed"`. Connection errors, timeouts, unsuccessful HTTP responses, and invalid delivery responses do not undo the insert.

## 2. API Documentation

### POST `/notifications`

Saves a notification, then attempts to forward it to the Presence Service.

**Request body:**

```json
{
  "user_id": 1,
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
| `user_id` | integer | Yes | Positive recipient ID referencing `student.id` |
| `type` | string | Yes | One of the three notification types listed below |
| `title` | string | Yes | Short notification heading |
| `description` | string | Yes | Notification message |
| `created_at` | datetime | Yes | Timezone-aware creation timestamp supplied by the caller as an ISO 8601 string |
| `read` | boolean | No | Always saved and forwarded as `false` on creation |
| `callerId` | integer or null | No | Optional caller ID referencing `student.id` |
| `id` | integer or null | No | Ignored on creation; PostgreSQL generates the ID |

The `type` field accepts only these exact, case-sensitive values:

- `partnerWannaSchedulePractice`
- `partnerWannaPracticeNow`
- `sessionReminder`

Missing required fields or an unsupported `type` result in an HTTP `422` validation response.

The saved notification is forwarded with its generated `id` and `read = false`. The numeric recipient ID is serialized as a string for Presence and in the creation response. Fetching notifications and marking them as read are not implemented yet.

**Successful creation response (HTTP `201`):**

```json
{
  "id": 42,
  "user_id": "1",
  "sent_count": 2,
  "delivery_status": "sent"
}
```

### Response Fields

| Field | Description |
|---|---|
| `id` | Database-generated ID of the saved notification |
| `user_id` | Recipient ID serialized as a string |
| `sent_count` | Successful WebSocket sends reported by Presence, or `null` when the count is unknown |
| `delivery_status` | `sent` for a positive count, `not_sent` for zero, or `failed` when the delivery attempt could not be confirmed |

A successful WebSocket send does not mean the user has read the notification.
For an offline user, creation still returns HTTP `201`, with `sent_count: 0`
and `delivery_status: "not_sent"`.

If Presence fails, creation still returns HTTP `201`:

```json
{
  "id": 42,
  "user_id": "1",
  "sent_count": null,
  "delivery_status": "failed"
}
```

The record is already saved, so callers should not repeat the creation request
solely because live delivery failed. A timeout can occur after Presence has
sent a message, which is why the count is `null` rather than zero. No automatic
delivery retry is implemented. Database insert errors still fail the request
and prevent the Presence call.
