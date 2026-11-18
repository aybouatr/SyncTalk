# WebSocket events

The same WebSocket receives three kinds of events. Check `type` first, then
`is_online` for presence updates.

| Event | How to recognize it | What the frontend does |
|---|---|---|
| Partner online | `type === "presence:update"` and `is_online === true` | Mark the partner online |
| Partner offline | `type === "presence:update"` and `is_online === false` | Mark the partner offline |
| Normal notification | One of the notification types below | Show it in the notification UI |

## Partner online

```json
{ "type": "presence:update", "user_id": 7, "is_online": true }
```

## Partner offline

```json
{ "type": "presence:update", "user_id": 7, "is_online": false }
```

For both presence events, `user_id` is the partner whose status changed.
Update that partner's `is_online` value. Do not add these events to the
notification list or increase the notification badge.

## Normal notification

```json
{
  "type": "sessionReminder",
  "user_id": "12",
  "title": "Practice reminder",
  "description": "Your session starts soon.",
  "created_at": "2026-11-17T10:00:00Z",
  "read": false
}
```

Here, `user_id` is the notification recipient. Normal notification types are:

- `partnerWannaSchedulePractice`
- `partnerWannaPracticeNow`
- `sessionReminder`
- `CallAccepted`
- `CallDeclined`

## Simple frontend handler

```javascript
// Inside your existing WebSocket message handler, after JSON.parse:
if (message.type === 'presence:update') {
  // Your function: find the partner by ID and update their status.
  updatePartnerStatus(message.user_id, message.is_online);
} else {
  // Your existing handler for normal notifications.
  handleNotification(message);
}
```

Check `type` to distinguish presence from normal notifications. Do not use
`if (message.is_online)` for that check: `false` is a valid offline event.
