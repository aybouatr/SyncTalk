# Transport security findings

Reviewed: 2026-11-17

Status: Open. This report documents the repository configuration; it does not verify a live deployment or apply fixes. An external TLS proxy could secure the public connection, but none was identified in the reviewed configuration.

## 1. Browser → Nginx uses HTTP

**Evidence:** `devops/nginx/nginx.conf:8` configures `listen 8080;` without SSL/TLS. `devops/docker/docker-compose.yml:13` publishes `8080:8080`.

**Impact:** When accessed directly over HTTP, the website and API traffic are unencrypted. An attacker able to observe or modify the network traffic could capture credentials, tokens, or personal data, or tamper with responses.

**Required change:** Configure HTTPS with a valid TLS certificate on Nginx or an external reverse proxy. Redirect public HTTP requests to HTTPS and ensure users access the application through the HTTPS endpoint. Port 8080 itself is not the problem; the missing TLS configuration is.

## 2. Nginx → backend uses HTTP

**Evidence:** `devops/nginx/nginx.conf:21` forwards authentication requests using `proxy_pass http://auth-service:8080;`. Other service routes also use HTTP upstreams.

**Impact:** Traffic on these internal connections is unencrypted. Exposure depends on the deployment network and who can access or intercept it. Docker network isolation does not provide encryption.

**Required change:** Assess the internal network trust boundary. HTTP may be acceptable between Nginx and services on a trusted, isolated Docker network after public TLS termination. If traffic crosses untrusted networks or requires encryption between services, configure TLS on the backend services and HTTPS upstreams with certificate verification in Nginx. Backend TLS changes are conditional on this requirement.

## 3. Client API requests inherit the website protocol

**Evidence:** `frontend/src/services/loginService.ts:4` calls `fetch("/api/auth/login", ...)` using a relative URL.

**Impact:** Opening the website over HTTP sends API requests, including login credentials, over HTTP. Opening it over HTTPS sends these requests over HTTPS. Relative URLs are not a vulnerability by themselves; they inherit the transport security of the page.

**Required change:** Serve and enforce HTTPS at the public entry point. These relative API URLs can remain unchanged.

## 4. Presence WebSocket explicitly uses unencrypted `ws://`

**Evidence:** `frontend/src/services/presenceSocket.ts:44` builds the connection URL as:

```ts
return `ws://${window.location.host}/ws/presence?token=${token}`;
```

**Impact:** On HTTP deployments, presence messages and the authentication token in the connection URL are transmitted without transport encryption. On HTTPS deployments, browsers generally block this insecure WebSocket connection as mixed content, breaking presence functionality.

**Required change:** Update the frontend to select the WebSocket protocol from the page protocol:

```ts
const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
return `${protocol}//${window.location.host}/ws/presence?token=${encodeURIComponent(token)}`;
```

This example assumes a valid token is available. Configure TLS on Nginx or an external proxy as described above; changing the URL alone does not enable TLS. Nginx already includes WebSocket upgrade headers for the presence route.

The presence backend can remain unchanged when Nginx terminates TLS and the internal network is trusted:

```text
Browser -- WSS (encrypted) --> Nginx -- WS --> Presence service
```

WSS protects the token in transit but does not prevent query parameters from appearing in request logs. Ensure logging at the proxy and service layers does not retain authentication tokens.

## Verification after remediation

- Confirm the public website loads over HTTPS with a valid certificate and HTTP redirects to HTTPS.
- Confirm browser network tools show API requests using HTTPS.
- Confirm the presence connection uses WSS, completes the WebSocket handshake, and delivers notifications without mixed-content errors.
- Confirm internal service exposure and upstream encryption match the chosen network trust boundary.
- Confirm request logs do not retain the presence authentication token.
