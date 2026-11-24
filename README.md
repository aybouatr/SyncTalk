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
| Presence and notifications | The other student receives the invitation, response or cancellation. Both students receive a five-minute reminder and a readiness event carrying the scheduled start time. The inbox keeps events for later. | ibennaje , sel-jari |
| Recent partners and dashboard | Students browse previous partners by page, search the displayed names and review appointments and feedback. | oukhiar, eazmir |
| Speech feedback | The feedback service accepts recorded speech and streams Gemini’s response. The UI assembles the pieces into a transcript and feedback the learner can review. | ibennaje |
| Deployment | One Nginx gateway serves the built frontend and routes API and socket traffic. Docker Compose starts the services together. | eazmir |

## Individual contributions

| Team member | Work | Challenge and solution |
|---|---|---|
| sel-jari | Built matchmaking and practice appointments. | Match delivery can time out. Retrying reuses the existing reservation so the same learners are not assigned twice. |
| eazmir | Built frontend features, integrated avatar storage and worked on Docker Compose and Nginx deployment. | Avatar images were stored on the local server, so they were lost when containers restarted and could not scale. Solution: I moved image storage to Cloudflare (R2) and saved only the image URL in the database. solved. |
| aybouatr | Built account and profile features and worked on database queries and service integration. | faced two challenges: retrieving student profile and language details efficiently and avoiding duplicate authentication logic across services. I solved the first by joining related tables on their foreign keys to fetch the data in one SQL query. I solved the second by centralizing token validation in the Auth Service. |
| oukhiar | Built WebRTC signaling, the recent-partners view and the dashboard. | Both peers sent an offer at the same time, which broke the negotiation. I fixed it by having the signaling server assign a single isInitiator flag, so only one peer creates the offer. |
| ibennaje | Built streaming speech feedback and worked on Presence and Notifications, including adding SQLAlchemy to the inbox. | Challenge: Keeping users’ online status accurate across multiple browser tabs. Solution: Tracked each WebSocket connection separately and marked users offline only when their last connection closed. |

## Technical stack

SyncTalk is a set of small services behind one Nginx gateway. Each service uses the framework that suits its job, and all of them run in Docker.

### Frontend

| Technology | Use |
|---|---|
| React 19 and TypeScript | Component-based UI for the profile, matching, call, dashboard and inbox screens. |
| Vite | Dev server and production build. |
| React Router | Client-side routing. |
| TanStack Query | Fetching, caching and refreshing server data. |
| Tailwind CSS | Utility-first styling. |
| Socket.IO client and native WebSocket | Live notifications and call signaling. |

### Backend

| Service | Stack | Role |
|---|---|---|
| Auth and User Management | .NET 8 (ASP.NET Core), Npgsql, JWT Bearer, BCrypt, MailKit, Google.Apis.Auth | Accounts, password hashing, token issuing, recovery emails, Google login and student profiles. |
| Scheduling | Node.js, Express 5, TypeScript, `pg` | Practice appointments. |
| Signaling | Node.js, Express, Socket.IO, TypeScript | Puts two browsers in the same room and relays WebRTC offers, answers and ICE candidates. |
| Matchmaking, Presence, Notification, Speech feedback | Python, FastAPI, Uvicorn, Pydantic | Matching queue, online status, notification inbox and Gemini feedback. |
| Avatar storage | Cloudflare Worker and R2 | Stores avatar images outside the containers. |

### Database

**PostgreSQL 16** is the single database system. It holds two logical databases: `auth_db` for credentials and tokens, and `userprofiledb` for profiles, sessions and notifications. The [Database schema](#database-schema) section describes the tables.

We chose it because:

- Our data is relational: students, languages, levels, interests, sessions and notifications reference each other through foreign keys. PostgreSQL enforces those links.
- Matching and booking need transactions. Reserving both learners together must succeed or fail as one operation.
- It has the types we need, such as `uuid` and `timestamptz`, and every language in our stack has a mature driver for it (Npgsql, `pg`, asyncpg and SQLAlchemy).
- It is open source and runs from one official Docker image.

### Real-time communication and infrastructure

| Technology | Use |
|---|---|
| WebRTC | Peer-to-peer audio and video between the two students. |
| Coturn (STUN/TURN) | Lets calls connect when browsers sit behind NAT or firewalls. |
| WebSockets and Socket.IO | Signaling, presence and live notification delivery. |
| Nginx | Gateway that serves the built frontend, terminates HTTPS and routes API and socket traffic. |
| Docker and Docker Compose | Builds and starts every service and the database with `make up`. |
| Google Gemini (`google-genai`) | Analyses recorded speech and streams feedback. |
| SQLAlchemy (async) with asyncpg | ORM for the Notification service. |

### Justification of major choices

- **React and TypeScript.** React's component model fits a UI with many stateful screens (queue, call, inbox). TypeScript catches mismatched data shapes between the UI and the APIs at build time.
- **Microservices with mixed frameworks.** Splitting by responsibility let each teammate own a service and work in parallel. Each service uses the stack its owner knew best and that fits the task. A service can be rebuilt without touching the others.
- **.NET for accounts.** ASP.NET Core has built-in JWT and authentication support, and mature libraries for password hashing and Google token validation. Security-sensitive code stays in one well-tested framework.
- **FastAPI for matching, presence, notifications and AI.** Its async model suits I/O-heavy work, such as streaming Gemini responses and holding many open connections. Pydantic validates requests, and the Python ecosystem has the Gemini SDK.
- **Express for scheduling and signaling.** Node's event loop handles many small, concurrent socket messages well, and Socket.IO adds reconnection and rooms out of the box.
- **WebRTC with WebSockets.** Media goes directly between browsers, so our servers do not carry or process video. The WebSocket channel is only used to set up the call. TURN is the fallback for networks that block direct connections.
- **Cloudflare R2 for avatars.** Container storage is lost on restart and does not scale. Object storage keeps images durable, and the database stores only the URL.
- **Docker Compose and Nginx.** One command starts the same environment on every machine. A single gateway gives the browser one origin, so there are no CORS problems and one HTTPS certificate.



## Database schema

 PostgreSQL runs the initialization scripts on a fresh data volume. [Account schema](backend/Auth-Service/database/init-auth.sql) · [Profile and scheduling schema](backend/UserManagement-Service/database/init.sql)

| 

```mermaid
erDiagram
    %% ---------- userprofiledb ----------
    nationality {
        bigint id PK
        varchar name_country
    }

    languages {
        bigint id PK
        varchar language
        varchar flag "default 🌐"
    }

    lavel_languge {
        bigint id PK
        varchar lavel_Name
    }

    interests {
        bigint id PK
        varchar interest_name
        bigint value_to_extract
        text description
        text icon
    }

    person {
        bigint id PK
        varchar FirstName
        varchar Last_Name
        date birthday
        varchar email
        varchar phone_number
        bigint fr_nationality FK
        bigint native_language FK
    }

    info_Target_languge {
        bigint id PK
        bigint FK_Languge FK
        bigint FK_lavel_languge FK
    }

    student {
        bigint id PK
        bigint auth_student_id UK "logical link to auth_db"
        date join_date
        bigint FK_person FK
        bigint interest FK
        varchar pathOfImageProfile
        text preferredtopicstodiscuss
        bigint FK_info_Target_languge FK
    }

    scheduled_sessions {
        uuid id PK "default gen_random_uuid()"
        bigint user_a
        bigint user_b
        timestamptz start_at
        integer duration_minutes "default 7"
        text status "default pending"
        timestamptz created_at "default now()"
        timestamptz actual_started_at
        timestamptz actual_ended_at
        integer speaking_seconds "default 0"
    }

    notification {
        bigint id PK
        bigint userid FK
        text type
        uuid session_id FK
        varchar title
        text description
        boolean read "default false"
        bigint callerId FK
        timestamptz created_at "default CURRENT_TIMESTAMP"
    }

    feedbackforstudent {
        serial id PK
        integer student_id UK
        text content
    }

    match_interactions {
        bigint id PK
        bigint fr_pair1 FK
        bigint fr_pair2 FK
        timestamp date_matched "default CURRENT_TIMESTAMP"
    }

    %% ---------- auth_db ----------
    auth_student {
        bigint id PK
        varchar gmail UK
        varchar password_hash
        bigint fk_refresh_token "logical link"
        varchar google_subject UK "partial unique, not null"
        boolean registration_completed "default true"
    }

    refresh_token {
        bigint id PK
        varchar token_hash UK
        timestamptz created_at "default now()"
        timestamptz expires_at
        timestamptz revoked_at
    }

    password_reset_codes {
        bigint id PK
        bigint auth_student_id "logical link"
        text codeVerify
        timestamptz expires_at
        integer attempts "default 0"
        boolean used "default false"
    }

    %% ---------- enforced relations (userprofiledb) ----------
    nationality ||--o{ person : "fr_nationality"
    languages ||--o{ person : "native_language"
    languages ||--o{ info_Target_languge : "FK_Languge"
    lavel_languge ||--o{ info_Target_languge : "FK_lavel_languge"
    person ||--o| student : "FK_person"
    info_Target_languge ||--o{ student : "FK_info_Target_languge"
    interests ||--o{ student : "interest"
    student ||--o{ notification : "userid (recipient)"
    student |o--o{ notification : "callerId (caller)"
    scheduled_sessions |o--o{ notification : "session_id (SET NULL on delete)"
    student ||--o{ match_interactions : "fr_pair1"
    student ||--o{ match_interactions : "fr_pair2"

    %% ---------- logical relations (not enforced) ----------
    student ||..o| feedbackforstudent : "student_id"
    auth_student ||..o| student : "auth_student_id"
    refresh_token |o..o{ auth_student : "fk_refresh_token"
    auth_student ||..o{ password_reset_codes : "auth_student_id"
```

Full interactive diagram: https://dbdiagram.io/d/6b0410894af980b2fb59d359

## Modules

Our plan totals **19 points**. The table shows what the team intends to demonstrate. A module earns its points when its full requirements pass peer evaluation.

### Web - 7 planned points

| Module | Points | What to show | Contributors |
|---|---:|---|---|
| Frontend and backend frameworks · Web major | 2 | Follow an appointment from the React form through the Express Scheduling API to PostgreSQL. | (aybouatr, eazmir, oukhiar, ibennaje, sel-jari) |
| WebSockets · Web major | 2 | Sign in as two students, deliver a live invitation and reconnect one browser. | (oukhiar, ibennaje, eazmir) |
| ORM · Web minor | 1 | Trace an inbox request through Notification’s SQLAlchemy model and async database session. | (ibennaje) |
| Complete notification system · Web minor | 1 | Planned. Appointment notifications exist. The module requires coverage of all creation, update and deletion actions. | (ibennaje, oukhiar). |
| Advanced search · Web minor | 1 | The target is filtering, sorting and pagination. Recent Partners currently filters names on the loaded page and supports paging. |  (oukhiar, eazmir). |

### User Management - 3 points

| Module | Points | What to show | Contributors |
|---|---:|---|---|
| User management · major | 2 | Demonstrate profile editing, avatars, recent partners and online status. There is no friend list yet. | (aybouatr).  |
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

### Claimed modules

**6 majors × 2 + 4 minors × 1 = 16 claimed points.** Evaluation requires at least 14. We checked each module against the code and left out three planned minors that are not finished.

| Module | Points | Why we chose it | How it works |
|---|---:|---|---|
| Frontend and backend frameworks · major | 2 | Each part of the app has a different job, so we picked a fitting framework for each. | A React frontend talks to Express, ASP.NET Core and FastAPI services through one gateway. |
| WebSockets · major | 2 | Invitations and reminders must reach students instantly. | A live connection per browser pushes notifications and online status, and reconnects after a drop. |
| ORM · minor | 1 | The inbox is read and written constantly, and an ORM keeps that code short. | The Notification service stores its data through SQLAlchemy models. |
| User management · major | 2 | Matching depends on each student's languages, level and interests. | Students register, edit their profile and avatar, see who is online and review past partners. There is no friend list. |
| Google OAuth 2.0 · minor | 1 | Students can skip creating another password. | Google confirms the student's identity, then the Auth Service signs them in or creates the account. |
| LLM system interface · major | 2 | Learners need to know what to fix after practising. | Recorded speech goes to Gemini, which streams feedback back. Failures return clear errors and each user is rate limited. |
| Voice/speech integration · minor | 1 | The app is about speaking, so feedback must come from real speech. | The browser records the learner's voice and sends it for feedback. |
| Backend microservices · major | 2 | Each teammate could own, build and restart one service. | Separate services for accounts, matching, calls, scheduling, notifications and feedback run together with Docker Compose. |
| WebRTC video calling · major | 2 | Live conversation is the point of language practice. | Two browsers connect to each other for audio and video, with a signaling service to set up the call. |
| Language-partner matchmaking · minor | 1 | Learners can find a partner without knowing anyone. | A queue pairs learners by language, level and interests, and a retry never creates a second match. |

**Not claimed yet:** Complete notification system (no delete or edit), Advanced search (no sorting) and Sentiment analysis (not implemented). Without the User management major, the total would still be 14 points.

## Resources

- Frontend components, Python API routes and the reverse proxy - [React tutorial](https://react.dev/learn), [FastAPI tutorial](https://fastapi.tiangolo.com/tutorial/) and [NGINX beginner’s guide](https://nginx.org/en/docs/beginners_guide.html).
- Calls and storage - [MDN’s WebRTC guide](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API), [PostgreSQL constraints](https://www.postgresql.org/docs/16/ddl-constraints.html) and [SQLAlchemy’s ORM guide](https://docs.sqlalchemy.org/en/20/orm/).


**How we used AI.** We used AI tools in four ways during development:

- **Testing and debugging.** We used AI to help write test cases, reproduce problems and trace bugs in scheduling, notification and service-to-service calls.
- **Architecture suggestions.** We asked AI for architecture options and compared the trade-offs before choosing one. 
- **Learning concepts.** We used AI as a tutor to understand WebRTC, WebSockets, JWT authentication, SQLAlchemy and database relationships. 
- **Documentation.** AI helped draft this README, and we reviewed and corrected it.

All final decisions, code and reviews were done by the team, and every member can explain the parts they built. In the app itself, Gemini analyses recorded speech and generates practice feedback.