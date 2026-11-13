import express, { Request, Response } from 'express';
import { Server, Socket } from 'socket.io';
import { createServer } from 'http';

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

app.post("/api/call/accept", (req: Request, res: Response) => {
    const { requesterUserId, targetUserId } = req.body;

    if (!isValidUserId(requesterUserId) || !isValidUserId(targetUserId)) {
        return res.status(400).json({ message: "Invalid payload structure" });
    }

    
    
});

io.use((socket, next) => {
    const raw = socket.handshake.headers["x-user-id"];       // string | string[] | undefined
    const userId = Number(Array.isArray(raw) ? raw[0] : raw);

    if (!isValidUserId(userId)) {
        return next(new Error("unauthorized"));               // client gets 'connect_error'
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

    console.log(`user ${userId} connected (socket ${socket.id})`);
    socket.emit("status", "waiting for match ...");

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
        console.log(`user ${userId} disconnected`);
        if (onlineUsers.get(userId) === socket.id) {
            onlineUsers.delete(userId);
        }
    });
});

const PORT = 8080;
httpServer.listen(PORT, () => {
    console.log(`server listening on port ${PORT}`);
});