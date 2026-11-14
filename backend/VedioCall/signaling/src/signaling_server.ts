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

const NOTIFICATION_URL = "http://notification-service:8001/notifications";

type NotificationType = 'partnerWannaPracticeNow' | 'CallAccepted' | 'CallDeclined';

type AppNotification = {
  userId: number
  type: NotificationType
  title: string
  description: string
  read: boolean
  callerId?: number
  roomId?: string
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isValidSessionId = (value: unknown): value is string =>
    typeof value === "string" && UUID_RE.test(value);

const isValidUserId = (value: unknown): value is number =>
    typeof value === "number" && Number.isInteger(value) && value > 0;

const onlineUsers = new Map<number, string>();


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
        console.log(`Not online. userA: ${userAId} (${!!sockA}), userB: ${userBId} (${!!sockB})`);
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

    console.log("invite body:", req.body, "content-type:", req.headers["content-type"]);
    console.log("types:", typeof requesterUserId, typeof targetUserId);

    if (!isValidUserId(requesterUserId)) {
        return res.status(400).json({ message: `bad requesterUserId: ${JSON.stringify(requesterUserId)}` });
    }
    if (!isValidUserId(targetUserId)) {
        return res.status(400).json({ message: `bad targetUserId: ${JSON.stringify(targetUserId)}` });
    }

    if (requesterUserId === targetUserId) {
        return res.status(400).json({ message: "You cannot invite yourself" });
    }

    const requestData : AppNotification = {
        userId: targetUserId,
        type: 'partnerWannaPracticeNow',
        title: 'Practice Session Invitation',
        description: 'You have been invited to a practice session.',
        read: false,
        callerId: requesterUserId,
    };

    const response = await fetch(NOTIFICATION_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
    });

    if (response.ok) {
        return res.status(201).json({ message: "Notification sent successfully" });
    } else {
        const errorData = await response.json();
        return res.status(response.status).json({ message: errorData.message || "Failed to send notification" });
    }
});

app.post("/api/call/accept", async (req: Request, res: Response) => {
    const { requesterUserId, targetUserId } = req.body;

    if (!isValidUserId(requesterUserId) || !isValidUserId(targetUserId)) {
        return res.status(400).json({ message: "Invalid payload structure" });
    }

    const roomId = randomUUID();

    const requestData = {
        userId: requesterUserId,
        callerId: targetUserId,
        type: 'CallAccepted',
        title: 'Call Accepted',
        description: 'Your practice session call was accepted.',
        read: false,
        roomId: roomId,
    };

    const response = await fetch(NOTIFICATION_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
    });

    if (response.ok) {
        return res.status(200).json({
            message: "Call accepted successfully", 
            roomId: roomId 
        });
    } else {
        const errorData = await response.json();
        return res.status(response.status).json({ message: errorData.message || "Failed to send notification" });
    }
});

app.post("/api/call/decline", async (req: Request, res: Response) => {
    const { requesterUserId, targetUserId } = req.body;

    if (!isValidUserId(requesterUserId) || !isValidUserId(targetUserId)) {
        return res.status(400).json({ message: "Invalid payload structure" });
    }

    const requestData = {
        userId: requesterUserId,
        callerId: targetUserId,
        type: 'CallDeclined',
        title: 'Call Declined',
        description: 'Your practice session call was declined.',
        read: false,
        roomId: null,
    };

    const response = await fetch(NOTIFICATION_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
    });

    if (response.ok) {
        return res.status(200).json({ message: "Call declined successfully" });
    } else {
        const errorData = await response.json();
        return res.status(response.status).json({ message: errorData.message || "Failed to send notification" });
    }
});

io.use((socket, next) => {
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