# Partner presence: problem and proposed solution

This document describes the current implementation and the changes needed for live online/offline status. It does not implement those changes.

## Problem

Partner status is currently a snapshot taken when the frontend requests partner data. If a partner connects or disconnects after that request, the displayed status stays unchanged until another fetch happens, such as after refreshing the page.

Example:

1. Alice loads her partner list while Bob is offline.
2. The API returns Bob with `is_online: false`.
3. Bob opens the app and connects to the presence WebSocket.
4. The presence service now knows Bob is online, but Alice receives no status-change event.
5. Alice's page continues showing Bob as offline, with the call button disabled.
6. Refreshing makes a new API request, which returns Bob's current status.

The same problem occurs when an online partner goes offline.

## Why it happens in this codebase

- `backend/UserManagement-Service/UserProfileService.Business/Services/ServiceMatch_Interactions.cs` calls the presence service in `IsUserOnline()` while constructing partner responses. That value is accurate only for the time of the lookup. A failed lookup also returns `false`, so a temporary presence-service failure can produce an offline snapshot.
- `frontend/src/services/user-partners.API.ts` caches partner responses using React Query. It has no polling interval and no presence-event handler to update those responses.
- `frontend/src/utils/Stale-Time.tsx` sets `STALE_TIME` to five minutes. This marks cached data as fresh for five minutes; it does not schedule a refresh every five minutes.
- `backend/presence-service/app/presence/manager.py` tracks active connections, including multiple connections per user, but does not publish online/offline transitions.
- `backend/presence-service/app/api/websocket.py` registers connections and removes them on disconnect. Its receive loop does not implement presence subscriptions.
- `frontend/src/services/presenceSocket.ts` dispatches incoming messages, but currently types all messages as `AppNotification`. Its routing also classifies any message containing `userId` as a notification before considering a `presence:` prefix.
- `frontend/src/components/RecentPartnerView.tsx` renders `partner.is_online` directly. It has no live source that changes that value.

Having a WebSocket connection registers a user's presence and supports notifications, but does not automatically synchronize other users' partner lists.

## Proposed solution

Keep the existing API for partner profiles and initial status. Extend the existing WebSocket with a dedicated presence subscription, snapshot, and change-event protocol. Apply received statuses to the frontend's cached partner data.

### 1. Subscribe to relevant partners

When partner data loads, subscribe to presence for the relevant partner IDs. Track subscriptions per WebSocket connection, clean them up on disconnect, and update them when the displayed or cached partner set changes.

The server must verify that requested IDs are partners the authenticated user is allowed to view. The presence service currently has no partner relationship lookup, so add an internal lookup through UserManagement. Reuse the existing match relationship rules; do not assume the browser's supplied IDs establish authorization. Protect the internal lookup using the project's service-to-service access mechanism and keep it unavailable through public routes.

After accepting a subscription, send a snapshot of the subscribed users' current statuses. This closes the gap between the original HTTP fetch and registering for live events.

Proposed messages, using string IDs consistently on the wire:

```json
{"type":"presence:subscribe","userIds":["42","81"]}
```

```json
{"type":"presence:snapshot","users":[{"userId":"42","online":true},{"userId":"81","online":false}]}
```

```json
{"type":"presence:changed","userId":"42","online":false}
```

Normalize IDs when matching events to frontend partner records, whose IDs are currently numeric. Define whether a subscription replaces the connection's previous set; replacement is a simple way to avoid accumulating obsolete subscriptions.

### 2. Publish actual online/offline transitions

- Publish `online: true` when a user's connection count changes from zero to one.
- Publish `online: false` when their connection count changes from one to zero.
- Opening a second tab must not generate another online transition.
- Closing one tab while another remains connected must not mark the user offline.
- Deliver changes to authorized subscribed connections. Isolate failed sends so one broken connection does not stop delivery to others.

Serialize snapshot delivery and subsequent changes per connection so a late snapshot cannot overwrite a newer transition.

### 3. Update the frontend cache

Introduce separate TypeScript types for presence messages and typed socket subscriptions. Route `presence:*` messages before the generic notification checks. Keep presence events out of the notification UI.

Add one application-level presence bridge that manages subscriptions and applies snapshots and changes to every matching cached record:

- `['partners', page]` for partner pages.
- `['recentPartners', count]` for recent-partner lists.
- `['partner', partnerId]` for individual partner queries.

Use immutable cache updates and change only `is_online`. Existing components should then rerender their labels, status dots, and call buttons without requiring their own socket connections.

Maintain the latest received presence state separately within the bridge and reconcile it when HTTP partner responses finish loading. Otherwise, an older in-flight response could overwrite a newer WebSocket status. Ensure newly fetched pages are subscribed and receive a current snapshot as well.

### 4. Recover after connection loss

On every WebSocket reconnect, restore subscriptions and request a fresh snapshot. Events may have been missed while disconnected. Clear presence state and subscriptions on logout or account changes, and ignore callbacks from obsolete sockets.

Do not interpret losing the viewer's socket as proof that every partner is offline. Treat previously received statuses as temporarily unconfirmed until resynchronization completes.

Use `wss://` when the page is served over HTTPS and `ws://` for HTTP. The current URL builder always uses `ws://`.

### 5. Verify dropped-connection detection

Confirm that the running WebSocket server uses ping/pong timeouts so a crashed browser or lost network eventually removes its connection. Offline detection after an abrupt network loss is bounded by those timeouts, not instantaneous.

`app/core/config.py` declares `WS_PING_INTERVAL` and `WS_PING_TIMEOUT`, but the Dockerfile's Uvicorn command does not explicitly wire those application settings into server options. Verify effective runtime behavior and configure it explicitly if needed; the existence of those settings alone does not prove they control the server.

## Files to touch

Paths below are relative to the repository root. New files are proposed names.

### Presence backend

| File | Planned change |
| --- | --- |
| `backend/presence-service/app/presence/manager.py` | Track subscriptions, produce snapshots, detect first/last connection transitions, and deliver changes with failed-send isolation. |
| `backend/presence-service/app/api/websocket.py` | Parse subscription messages, validate access, send snapshots, and clean up subscriptions on disconnect. |
| `backend/presence-service/app/presence/models.py` | Add dedicated presence protocol models while retaining notification models. |
| `backend/presence-service/app/services/partner_client.py` (new) | Query UserManagement to validate which requested partner IDs the connected user may subscribe to. |
| `backend/presence-service/app/core/config.py` | Add internal partner-lookup configuration and review heartbeat settings. |
| `backend/presence-service/tests/test_presence.py` | Test first/last connection transitions, subscription cleanup, snapshot consistency, and failed deliveries. |
| `backend/presence-service/tests/test_websocket.py` | Test subscriptions, authorization, message validation, snapshots, and reconnect behavior. |
| `backend/presence-service/README.md` | Document the presence protocol and runtime configuration. |

### Partner relationship lookup

| File | Planned change |
| --- | --- |
| `backend/UserManagement-Service/UserProfileService.Api/Controllers/InternalPresenceController.cs` (new) | Expose an internal, service-authenticated endpoint for validating requested partner IDs for a user. |
| `backend/UserManagement-Service/UserProfileService.Business/Services/ServiceMatch_Interactions.cs` | Provide the relationship-validation operation, reusing existing relationship rules. Preserve initial presence lookup for partner API responses. |
| `backend/UserManagement-Service/UserProfileService.Data/Entities/Match_Interactions.cs` | Reuse the existing relationship check or add a batch lookup if needed to validate multiple IDs efficiently. |

The internal endpoint's authentication and service registration may also require changes to UserManagement startup/configuration. Confirm the existing mechanism before implementation.

### Frontend

| File | Planned change |
| --- | --- |
| `frontend/src/types/presence.ts` (new) | Define subscription, snapshot, and change-event types. |
| `frontend/src/services/presenceSocket.ts` | Add typed presence routing, subscription sending, reconnect lifecycle notifications, obsolete-socket guards, and protocol-aware socket URLs. |
| `frontend/src/services/partnerPresence.ts` (new) | Manage desired partner subscriptions, latest presence state, snapshot recovery, and immutable updates across partner caches. |
| `frontend/src/services/user-partners.API.ts` | Coordinate partner query results with the presence bridge so newly fetched data is subscribed and reconciled. |
| `frontend/src/App.tsx` | Install and clean up the single presence bridge alongside the existing authenticated socket lifecycle. |
| `frontend/src/services/authStorage.ts` | Review logout/account-change cleanup and extend it if the bridge requires explicit reset. |

`RecentPartnerView.tsx` and `ScheduledSessionsView.tsx` already read `is_online`; their status rendering should work once cache updates arrive. They only need changes if an explicit reconnecting/unknown indicator is introduced. `AppNotification.ts` can remain notification-specific. The shared `STALE_TIME` does not need to change for live presence.

### Runtime files to review; change only if needed

| File | Reason |
| --- | --- |
| `backend/presence-service/Dockerfile` | Make effective WebSocket ping interval and timeout explicit if runtime verification requires it. |
| `devops/docker/docker-compose.yml` | Supply internal lookup configuration and verify service connectivity. |
| `devops/nginx/nginx.conf` | Verify WebSocket forwarding, authenticated identity, timeout compatibility, and that the new internal endpoint is not publicly exposed. |

## Acceptance checks

1. With Alice viewing partners, Bob connects: Alice sees Bob online and the call button becomes enabled without refresh.
2. Bob closes his last connection: Alice sees Bob offline without refresh.
3. Bob uses two tabs: closing one keeps him online; closing the last marks him offline.
4. Alice loses her connection while Bob's status changes: reconnecting restores the correct status from a fresh snapshot.
5. A partner connects between the initial API fetch and subscription: the snapshot corrects the initial value.
6. A delayed HTTP response cannot overwrite a newer presence event.
7. Paging, recent-partner lists, and individual partner views all converge to the same status.
8. Presence events do not appear as notifications; existing call and scheduling notifications still work.
9. Unauthorized subscriptions are rejected; the internal relationship endpoint is not publicly accessible.
10. Logout/account changes remove the previous user's subscriptions and presence state.
11. Abrupt network loss is detected within the configured server timeout behavior, and HTTPS deployments connect using `wss://`.

Add focused automated coverage for the protocol and cache reconciliation during implementation, then run the frontend build and the presence-service tests. This documentation-only change does not require application tests.

## Deployment boundary

The current presence manager keeps connections in process memory. This design assumes one presence-service process. Multiple workers or replicas require shared presence coordination and a message broker so users connected to different processes can see each other's changes. That scaling work is separate from the single-process implementation above.

Reducing `staleTime` or adding polling alone does not implement this event-driven behavior. The essential flow is: connection transition → presence event → frontend cache update → component rerender.
