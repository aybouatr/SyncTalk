import express, { Request, Response } from 'express';
import { Server, Socket } from 'socket.io';
import { createServer } from 'http';
import { randomUUID } from 'crypto';

const app = express();
app.use(express.json());
const httpServer = createServer(app);
const io = new Server(httpServer, {
    path: "/ws/signaling",
});


const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isValidSessionId = (value: unknown): value is string =>
    typeof value === "string" && UUID_RE.test(value);

const isValidUserId = (value: unknown): value is number =>
    typeof value === "number" && Number.isInteger(value) && value > 0;

const onlineUsers = new Map<number, string>();

const startedSessions = new Map<string, { startedAt: Date; userIds: [number, number] }>();

const NOTIFICATION_URL = "http://notification-service:8001/notifications";
const SCHEDULING_URL = "http://scheduling-service:8080";

type NotificationType = 'partnerWannaPracticeNow' | 'CallAccepted' | 'CallDeclined' | 'CallCancelled';

type AppNotification = {
    user_id: number
    type: NotificationType
    title: string
    description: string
    created_at?: string
    read?: boolean
    callerId?: number
    roomId?: string
}

async function pushNotification(payload: AppNotification) {
    try {
        const response = await fetch(NOTIFICATION_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                read: false,
                created_at: new Date().toISOString(),
                ...payload,
            }),
        });

        if (response.ok) return { ok: true as const };

        const detail = await response.text();
        console.error("notification service:", response.status, detail);
        return { ok: false as const, detail };
    } catch (err) {
        console.error("notification service unreachable:", err);
        return { ok: false as const, detail: "Notification service unreachable" };
    }
}

app.post("/internal/match-created", (req: Request, res: Response) => {
    const { session_id: roomId, student_ids_: studentIds } = req.body;

    if (!isValidSessionId(roomId) || !Array.isArray(studentIds)
        || studentIds.length !== 2 || !studentIds.every(isValidUserId)) {
        return res.status(400).json({ message: "Invalid payload structure" });
    }

    const [userAId, userBId] = studentIds as [number, number];
    const sockA = io.sockets.sockets.get(onlineUsers.get(userAId) ?? "");
    const sockB = io.sockets.sockets.get(onlineUsers.get(userBId) ?? "");

    if (!sockA || !sockB) {
        return res.status(409).json({ message: "One or both users are not online" });
    }

    for (const sock of [sockA, sockB]) {
        sock.join(roomId);
        sock.emit("match-found", { partnerId: sock === sockA ? userBId : userAId, roomId, isInitiator: sock === sockA });
    }

    return res.status(201).json({ message: "Match processed successfully" });
});


app.post("/api/call/invite", async (req: Request, res: Response) => {
    const { requesterUserId, targetUserId } = req.body ?? {};

    if (!isValidUserId(requesterUserId) || !isValidUserId(targetUserId)) {
        return res.status(400).json({ message: "Invalid payload structure" });
    }
    if (requesterUserId === targetUserId) {
        return res.status(400).json({ message: "You cannot invite yourself" });
    }

    const sessionId = req.body?.sessionId;
    if (sessionId !== undefined && !isValidSessionId(sessionId)) {
        return res.status(400).json({ message: "Invalid sessionId" });
    }

    const result = await pushNotification({
        user_id: targetUserId,
        type: 'partnerWannaPracticeNow',
        title: 'Practice Session Invitation',
        description: 'You have been invited to a practice session.',
        callerId: requesterUserId,
        roomId: sessionId,
    });

    if (!result.ok) return res.status(502).json({ message: "Failed to send notification", detail: result.detail });
    return res.status(201).json({ message: "Notification sent successfully" });
});

app.post("/api/call/accept", async (req: Request, res: Response) => {
    const { requesterUserId, targetUserId } = req.body ?? {};

    if (!isValidUserId(requesterUserId) || !isValidUserId(targetUserId)) {
        return res.status(400).json({ message: "Invalid payload structure" });
    }

    const sessionId = req.body?.sessionId;
    if (sessionId !== undefined && !isValidSessionId(sessionId)) {
        return res.status(400).json({ message: "Invalid sessionId" });
    }
    const roomId = sessionId ?? randomUUID();

    if (sessionId) {
        const startedAt = new Date();
        try {
            const startResponse = await fetch(`${SCHEDULING_URL}/internal/appointments/${sessionId}/start`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    started_at: startedAt.toISOString(),
                    user_a: requesterUserId,
                    user_b: targetUserId,
                }),
            });
            if (!startResponse.ok) {
                console.error("scheduling service start:", startResponse.status, await startResponse.text());
                return res.status(502).json({ message: "Failed to start the scheduled session" });
            }
            startedSessions.set(sessionId, { startedAt, userIds: [requesterUserId, targetUserId] });
        } catch (err) {
            console.error("scheduling service unreachable:", err);
            return res.status(502).json({ message: "Scheduling service unreachable" });
        }
    }

    const result = await pushNotification({
        user_id: requesterUserId,
        type: 'CallAccepted',
        title: 'Call Accepted',
        description: 'Your practice session call was accepted.',
        callerId: targetUserId,
        roomId,
    });

    if (!result.ok) return res.status(502).json({ message: "Failed to send notification", detail: result.detail });
    
    return res.status(200).json({ message: "Call accepted successfully", roomId });
});

app.post("/api/call/end", async (req: Request, res: Response) => {
    const { sessionId, requesterUserId } = req.body ?? {};

    if (!isValidSessionId(sessionId) || !isValidUserId(requesterUserId)) {
        return res.status(400).json({ message: "Invalid payload structure" });
    }

    const started = startedSessions.get(sessionId);
    if (!started) return res.status(200).json({ message: "Session already ended or not started" });
    if (!started.userIds.includes(requesterUserId)) {
        return res.status(403).json({ message: "You are not part of this session" });
    }
    startedSessions.delete(sessionId);

    try {
        const completeResponse = await fetch(`${SCHEDULING_URL}/internal/appointments/${sessionId}/complete`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                started_at: started.startedAt.toISOString(),
                ended_at: new Date().toISOString(),
            }),
        });
        if (!completeResponse.ok) {
            console.error("scheduling service complete:", completeResponse.status, await completeResponse.text());
            return res.status(502).json({ message: "Failed to complete the session" });
        }
    } catch (err) {
        console.error("scheduling service unreachable:", err);
        return res.status(502).json({ message: "Scheduling service unreachable" });
    }

    return res.status(200).json({ message: "Session completed successfully" });
});

app.post("/api/call/decline",async (req: Request, res: Response) => {
    const { requesterUserId, targetUserId } = req.body ?? {};

    if (!isValidUserId(requesterUserId) || !isValidUserId(targetUserId)) {
        return res.status(400).json({ message: "Invalid payload structure" });
    }

    const result = await pushNotification({
        user_id: requesterUserId,
        type: 'CallDeclined',
        title: 'Call Declined',
        description: 'Your practice session call was declined.',
        callerId: targetUserId,
    });

    if (!result.ok) return res.status(502).json({ message: "Failed to send notification", detail: result.detail });
    return res.status(200).json({ message: "Call declined successfully" });
});

app.post("/api/call/cancel", async (req: Request, res: Response) => {
    const { requesterUserId, targetUserId } = req.body ?? {};

    if (!isValidUserId(requesterUserId) || !isValidUserId(targetUserId)) {
        return res.status(400).json({ message: "Invalid payload structure" });
    }
    if (requesterUserId === targetUserId) {
        return res.status(400).json({ message: "You cannot cancel a call to yourself" });
    }

    const result = await pushNotification({
        user_id: targetUserId,
        type: 'CallCancelled',
        title: 'Call Cancelled',
        description: 'The caller left before you answered.',
        callerId: requesterUserId,
    });

    if (!result.ok) return res.status(502).json({ message: "Failed to send notification", detail: result.detail });
    return res.status(200).json({ message: "Call cancelled successfully" });
});




io.use((socket: Socket, next) => {
    const raw = socket.handshake.headers["x-user-id"];
    const userId = Number(Array.isArray(raw) ? raw[0] : raw);

    if (!isValidUserId(userId)) {
        return next(new Error("unauthorized"));
    }
    socket.data.userId = userId;
    next();
});

io.on("connection", (socket: Socket) => {
    const userId: number = socket.data.userId;

    const oldSocketId = onlineUsers.get(userId);
    if (oldSocketId && oldSocketId !== socket.id) {
        io.sockets.sockets.get(oldSocketId)?.disconnect(true);
    }
    onlineUsers.set(userId, socket.id);

    socket.on("join-direct-room", ({ roomId }: { roomId: string }) => {
        if (isValidSessionId(roomId)) {
            socket.join(roomId);
        }
    });

    const relay = (event: string, key: "Offer" | "Answer" | "Ice") => {
        socket.on(event, (data: { roomId: string } & Record<string, unknown>) => {
            if (!isValidSessionId(data?.roomId) || !socket.rooms.has(data.roomId)) return;
            socket.to(data.roomId).emit(event, {
                [key]: data[key],
                SenderId: userId,
            });
        });
    };

    relay("webrtc-offer", "Offer");
    relay("webrtc-answer", "Answer");
    relay("webrtc-ice-candidate", "Ice");

    socket.on("disconnecting", () => {
        for (const room of socket.rooms) {
            if (room !== socket.id) {
                socket.to(room).emit("peer-left", { userId });
            }
        }
    });

    socket.on("disconnect", () => {
        if (onlineUsers.get(userId) === socket.id) {
            onlineUsers.delete(userId);
        }
    });
});

const PORT = 8080;
httpServer.listen(PORT, () => {
    console.log(`server listening on port ${PORT}`);
});