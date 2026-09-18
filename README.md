# Frontend Service
Hey team 👋

We will use **React + TypeScript + Vite** for the frontend.

This is the frontend structure we will follow:

```text
frontend/
│
├── public/
│   └── images/
│
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Navbar/
│   │   ├── Sidebar/
│   │   ├── Button/
│   │   ├── Modal/
│   │   ├── UserCard/
│   │   └── ...
│   │
│   ├── pages/               # Application pages
│   │   ├── Login/
│   │   ├── Register/
│   │   ├── Dashboard/
│   │   ├── Profile/
│   │   ├── Matching/
│   │   ├── Session/         # Live 1:1 call + timer (was Chat)
│   │   ├── Feedback/        # AI feedback after a session
│   │   ├── Notifications/
│   │   └── Leaderboard/     # TODO: backend owner not defined yet
│   │
│   ├── services/            # Backend/API communication
│   │   ├── apiClient.ts     # One HTTP client: JWT header + token refresh
│   │   ├── authService.ts
│   │   ├── userService.ts
│   │   ├── matchingService.ts
│   │   ├── sessionService.ts
│   │   ├── feedbackService.ts
│   │   └── notificationService.ts
│   │
│   ├── context/             # Global React state
│   │   ├── AuthContext.tsx
│   │   └── SocketContext.tsx  # One shared WebSocket connection
│   │
│   ├── hooks/               # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useSocket.ts
│   │   ├── useWebRTC.ts
│   │   └── useSessionTimer.ts
│   │
│   ├── types/               # TypeScript types
│   │   ├── User.ts
│   │   ├── Interest.ts
│   │   ├── Match.ts
│   │   ├── Session.ts
│   │   ├── Feedback.ts
│   │   └── Notification.ts
│   │
│   ├── utils/               # Helper functions
│   │   └── validation.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── package.json
├── tsconfig.json
├── vite.config.ts
├── Dockerfile
└── .dockerignore
```

### Git workflow for the frontend

We will use **`feature/frontend` as the frontend integration branch**.

When you want to work on a frontend feature, create your own feature branch from `feature/frontend`.

For example:

```text
feature/frontend
    │
    ├── frontend/login
    ├── frontend/register
    ├── frontend/profile
    ├── frontend/chat
    └── frontend/dashboard
```

If multiple developers are working on the frontend at the same time, each developer should work on their own feature branch.

For example:

```text
Developer 1 → frontend/login
Developer 2 → frontend/profile
Developer 3 → frontend/chat
```

**Do not work directly on `feature/frontend`.**

When your feature is finished:

```text
frontend/login
      ↓
Pull Request
      ↓
feature/frontend
```

After the frontend features are integrated and tested, `feature/frontend` can later be merged into `develop`.

### Goal

The goal is to keep the frontend organized and make it easier for multiple developers to work at the same time while reducing conflicts.

If you want to create a new frontend feature, follow the structure above and create your own feature branch.

**Note:** I suggest this workflow because Walid, Ilyas, Saad, and I will be working on the frontend at the same time. I think this is a clean way to organize our work and avoid unnecessary conflicts.
