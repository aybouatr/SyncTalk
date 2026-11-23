*This project has been created as part of the 42 curriculum by aybouatr, eazmir, oukhiar, ibennaje, sel-jari.*

# SyncTalk

## Description

**SyncTalk** is a language exchange app for students who want to practise speaking with another learner.

Create a profile with your languages, level and interests. SyncTalk uses those preferences to find a partner for a browser video call. After practice, you can read AI feedback on your speech, find your partner again and book a seven-minute follow-up. Both students get a reminder before the session starts.

## Instructions

### Prerequisites

- Git, GNU Make and a shell such as Bash or Zsh for the commands below.
- A running Docker Engine or Docker Desktop with BuildKit and Docker Compose **2.17.0 or newer**. The frontend build uses an additional build context for Nginx. [Docker Compose build reference](https://docs.docker.com/reference/compose-file/build/#additional_contexts)
- Port **8080** available on the host and internet access to download images and dependencies on the first build.
- Current stable Google Chrome. To try a video call, allow camera and microphone access.

Docker supplies Node.js, Python, .NET 8, PostgreSQL 16 and Nginx inside the containers.

### Run locally

**1. Get the project.** From a new directory, clone the development branch. If you already have the clone, open its root directory.

```sh
git clone --branch develop https://github.com/eazmir/ft_transcendence.git
cd ft_transcendence
```

**2. Copy the environment examples.** Run this loop from the project root. The `-n` flag keeps existing `.env` files.

```sh
for dir in . frontend backend/Auth-Service backend/UserManagement-Service \
           backend/scheduling-service backend/notification-service \
           backend/AIFeedbackService backend/cloudflare \
           backend/VedioCall/coturn backend/VedioCall/signaling; do
    cp -n "$dir/.env.example" "$dir/.env"
done
```

**TODO:** Add `backend/VedioCall/signaling/.env.example` so the loop can create Signaling's `.env` on a fresh checkout.

`backend/presence-service/.env.example` is for running Presence on its own. The main Compose stack uses the service's defaults.

**3. Fill in your settings.** Open the local `.env` files and replace the example credentials with your own.

| Where | What to set |
|---|---|
| Root `.env` | Set `POSTGRES_DB=userprofiledb`, `POSTGRES_USER` and `POSTGRES_PASSWORD`. Use the same credentials in service connection strings and `postgres` as the database host. |
| Auth and User Management | Point Auth at `auth_db` and User Management at `userprofiledb`. Use the same JWT issuer, audience and public key. Configure SMTP for account email. This checkout tracks a private signing key. Rotate it and supply a fresh pair through Compose secrets before using real accounts. |
| Scheduling and Notification | Set `DATABASE_URL` for both. Scheduling calls the profile and notification services. Notification uses `PRESENCE_SERVICE_URL` to reach connected students. |
| Signaling and TURN | Use the internal service URLs in the Signaling example. Set `TURN_EXTERNAL_IP` to an address both browsers can reach. Set `VITE_TURN_HOST` to the same address and match the frontend's TURN port, username and password to Coturn's settings. |
| Google sign-in and speech feedback | Set the same Google client ID in Auth’s `Google__ClientId` and the frontend’s `VITE_GOOGLE_CLIENT_ID`. Register the HTTPS origin with Google. Set `GEMINI_API_KEY` in `backend/AIFeedbackService/.env`. |
| Avatar storage | Set the Cloudflare account ID and API token in `backend/cloudflare/.env`. Starting the stack deploys the image worker to that account. |

**4. Build and start the app.** On the first run, Compose builds the service images and starts the containers in the background.

```sh
make up
```

**5. Check the deployment.** Run `make ps` to see the containers, then open [SyncTalk on localhost](https://localhost:8080). The local gateway generates a self-signed certificate. To try a call, use two accounts in separate browser profiles and allow camera and microphone access.

Use `make logs` to follow service logs and `make down` to stop the app while keeping the database. After changing code, run `make build` followed by `make up`. [Privacy Policy](https://localhost:8080/privacy) · [Terms of Service](https://localhost:8080/terms)

## Team information

| Team member | Role | Responsibility |
|---|---|---|
| ibennaje (Ilyas) | Product Owner, Developer | Speech feedback, streaming and the notification inbox. |
| sel-jari (Saad) | Project Manager, Developer | Coordinates service integration and builds matchmaking and scheduling. |
| oukhiar (Oualid) | Technical Lead, Developer | WebRTC signaling, recent partners and the dashboard. |
| eazmir (Mustapha) | Developer | Develops the frontend and avatar storage, and handles DevOps with Docker Compose and Nginx. |
| aybouatr (Ayoub) | Developer | Accounts, authentication and student profiles. |


## Project management

We split work by service and frontend feature, use GitHub feature branches, and bring changes together on `develop`. Most coordination happened in person when we were on site together. A booking is one example of the coordination involved. Scheduling sends the appointment ID, Notification stores it, and the frontend uses it to identify the invitation.

We used the `problems` forum on our Discord server to report and track bugs. We tagged posts by the area they affected, added screenshots when useful, and used replies and check-mark reactions to track progress.

## Features

| Feature | How it works | Contributors |
|---|---|---|
| Accounts and profiles | Students register, sign in with a password or Google, recover their account and edit their avatar and language preferences. | aybouatr |
| Matching | The queue considers language, level, interests and recent partners. It reserves both students together. If delivery to Signaling times out, retrying reuses the same match. | sel-jari |
| Video calls | Signaling connects two browsers to the same room. The browsers exchange connection details and use WebRTC for audio and video. | oukhiar |
| Practice appointments | A student proposes a time to a previous partner. The invitee can accept or decline. The sender can withdraw a pending invitation and either student can cancel a confirmed booking. | sel-jari, oukhiar |
| Presence and notifications | The other student receives the invitation, response or cancellation. Both students receive a five-minute reminder and a readiness event carrying the scheduled start time. The inbox keeps events for later. | ibennaje |
| Recent partners and dashboard | Students browse previous partners by page, search the displayed names and review appointments and feedback. | oukhiar, eazmir |
| Speech feedback | The feedback service accepts recorded speech and streams Gemini’s response. The UI assembles the pieces into a transcript and feedback the learner can review. | ibennaje |
| Deployment | One Nginx gateway serves the built frontend and routes API and socket traffic. Docker Compose starts the services together. | eazmir |

## Individual contributions

| Team member | Work | Challenge and solution |
|---|---|---|
| sel-jari | Built matchmaking and practice appointments. | Match delivery can time out. Retrying reuses the existing reservation so the same learners are not assigned twice. |
| eazmir | Built frontend features, integrated avatar storage and worked on Docker Compose and Nginx deployment. | Avatar images were stored on the local server, so they were lost when containers restarted and could not scale. Solution: I moved image storage to Cloudflare (R2) and saved only the image URL in the database. solved |
| aybouatr | Built account and profile features and worked on database queries and service integration. | faced two challenges: retrieving student profile and language details efficiently and avoiding duplicate authentication logic across services. I solved the first by joining related tables on their foreign keys to fetch the data in one SQL query. I solved the second by centralizing token validation in the Auth Service. |
| oukhiar | Built WebRTC signaling, the recent-partners view and the dashboard. | Challenge: Both peers sent an offer at the same time, which broke the negotiation. Solution: I fixed it by having the signaling server assign a single isInitiator flag, so only one peer creates the offer. |
| ibennaje | Built streaming speech feedback and worked on Presence and Notifications, including adding SQLAlchemy to the inbox. | Challenge: Keeping users’ online status accurate across multiple browser tabs. Solution: Tracked each WebSocket connection separately and marked users offline only when their last connection closed. |

## Technical stack

React, TypeScript and Tailwind CSS provide the screens and reusable components. Vite builds the frontend. ASP.NET Core on .NET 8 handles accounts and profiles. Auth uses BCrypt for passwords and signed JWTs for sessions.

The matcher keeps its waiting queue in Python. The Express scheduling service writes appointments to PostgreSQL so they survive restarts. Notification uses FastAPI and SQLAlchemy for the inbox. WebSockets deliver presence and signaling events, while WebRTC carries call media. The AI service uses FastAPI to stream feedback as newline-delimited JSON.

PostgreSQL gives the app a durable store for bookings and notifications. Its unique constraint on the booking, recipient and event type prevents duplicate notification rows.

**TODO:** Add the team’s reasons for the other major technology choices.

## Database schema

PostgreSQL 16 hosts two databases. An account ID identifies a login. A student ID identifies the profile used for matching, bookings and notifications. PostgreSQL runs the initialization scripts on a fresh data volume. [Account schema](backend/Auth-Service/database/init-auth.sql) · [Profile and scheduling schema](backend/UserManagement-Service/database/init.sql)

| Tables | What they store |
|---|---|
| `auth_student`, `refresh_token`, `password_reset_codes` in `auth_db` | Accounts have a `BIGINT` ID, unique email and password hash. Auth stores refresh-token hashes, expiry times and password recovery codes. |
| `student`, `person` in `userprofiledb` | Each student has a profile ID and a unique `auth_student_id` linking the profile to its account. |
| `nationality`, `languages`, `lavel_languge`, `info_Target_languge`, `interests` | Profile details and preferences. A target-language record pairs a language with a proficiency level. |
| `match_interactions`, `feedbackforstudent` | Previous pairings with their timestamps, and feedback associated with a student. |
| `scheduled_sessions` | A booking has a UUID, two student IDs, a `TIMESTAMPTZ` start, duration and status. Actual start and end times track completed calls. |
| `notification` | Each inbox row has a recipient, event type, message and read flag. An optional `session_id` links it to a booking. A unique constraint on `(session_id, userid, type)` prevents duplicate events for the same booking and recipient. |

**TODO:** Add the exact field names and types for the remaining key fields. Spell out the main relationships, including which links the database enforces.

## Modules

Our plan totals **19 points**. The table shows what the team intends to demonstrate. A module earns its points when its full requirements pass peer evaluation.

### Web - 7 planned points

| Module | Points | What to show | Contributors |
|---|---:|---|---|
| Frontend and backend frameworks · Web major | 2 | Follow an appointment from the React form through the Express Scheduling API to PostgreSQL. | (aybouatr, eazmir, oukhiar, ibennaje, sel-jari) |
| WebSockets · Web major | 2 | Sign in as two students, deliver a live invitation and reconnect one browser. | (oukhiar, ibennaje, eazmir) |
| ORM · Web minor | 1 | Trace an inbox request through Notification’s SQLAlchemy model and async database session. | (ibennaje) |
| Complete notification system · Web minor | 1 | Planned. Appointment notifications exist. The module requires coverage of all creation, update and deletion actions. | Appointment notifications (ibennaje, oukhiar). TODO: Credit remaining coverage. |
| Advanced search · Web minor | 1 | The target is filtering, sorting and pagination. Recent Partners currently filters names on the loaded page and supports paging. | Recent Partners (oukhiar, eazmir). TODO: Confirm remaining search work. |

### User Management - 3 points

| Module | Points | What to show | Contributors |
|---|---:|---|---|
| User management · major | 2 | Demonstrate profile editing, avatars, profiles, adding friends and online status. The checkout includes profile and presence features. | Profiles (aybouatr). Presence (ibennaje). TODO: Confirm friends contributor. |
| Google OAuth 2.0 · minor | 1 | Sign in with Google and open the linked student profile. | (aybouatr, eazmir, oukhiar) |

### Artificial Intelligence - 4 planned points

| Module | Points | What to show | Contributors |
|---|---:|---|---|
| LLM system interface · major | 2 | Generate text feedback from submitted practice audio. Demonstrate streamed responses, error handling and rate limiting. | (ibennaje) |
| Voice/speech integration · minor | 1 | Record speech in the browser and submit it for practice feedback. | (ibennaje) |
| Sentiment analysis · minor | 1 | Planned analysis of sentiment in user-generated content. | (ibennaje). |

### DevOps - 2 points

| Module | Points | What to show | Contributors |
|---|---:|---|---|
| Backend microservices · DevOps major | 2 | Trace one match across the matching and signaling services, then one booking across Scheduling and Notification. | Deployment (eazmir). Service implementation credits are listed under Features. |

### Modules of Choice - 3 planned points

| Module | Points | What to show | Contributors |
|---|---:|---|---|
| WebRTC video calling · custom major | 2 | Start a two-way browser call and show how the peers exchange offers, answers and ICE candidates, then release media and the connection when the call ends. | (oukhiar) |
| Language-partner matchmaking · custom minor | 1 | Queue learners and show how the service ranks partners, reserves both learners together, and reuses the same match on a signaling retry. | (sel-jari) |

**WebRTC video calling.** Live conversation is central to language practice. The major covers coordinating the two browsers through Signaling, negotiating an audio and video connection, and managing the call lifecycle.

**Matchmaking.** The matching queue helps learners find a practice partner on demand. It filters by target language and ranks candidates by level difference, shared interests and recent pairings. Reserving both learners in one operation and reusing the session ID on retries are the technical challenges behind this minor. [Matchmaking service](backend/MatchmakingService/README.md)

**6 majors × 2 + 7 minors × 1 = 19 planned points.**

**TODO:** For each claimed module, explain why we chose it and how it works. Verify the implementation and contributor credits, then update the claimed total. Evaluation requires at least 14 points from fully working modules.

## Resources

- Service guides - [Matchmaking](backend/MatchmakingService/README.md), [Scheduling](backend/scheduling-service/README.md), [Notification](backend/notification-service/README.md), [Presence](backend/presence-service/README.md) and [speech feedback](backend/AIFeedbackService/README.md).
- Frontend components, Python API routes and the reverse proxy - [React tutorial](https://react.dev/learn), [FastAPI tutorial](https://fastapi.tiangolo.com/tutorial/) and [NGINX beginner’s guide](https://nginx.org/en/docs/beginners_guide.html).
- Calls and storage - [MDN’s WebRTC guide](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API), [PostgreSQL constraints](https://www.postgresql.org/docs/16/ddl-constraints.html) and [SQLAlchemy’s ORM guide](https://docs.sqlalchemy.org/en/20/orm/).

**How we used AI.** We used AI to debug scheduling and notification issues, understand database relationships, and discuss the application design. One design question was how to pass a booking ID from Scheduling to Notification so the frontend could identify the right session. AI also helped draft this README. In the app itself, Gemini analyses recorded speech and generates practice feedback.