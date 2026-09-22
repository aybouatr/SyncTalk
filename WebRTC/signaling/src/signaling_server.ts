import express, { Request, Response }  from 'express'
import { Server, Socket } from 'socket.io'
import { createServer } from 'http'

const app = express();
app.use(express.json());
const httpServer = createServer(app);
const io = new Server(httpServer, { 
        cors: {
            origin : "*",
            methods: ["GET", "POST"]
        }
    });

interface Room {
    userAid: String;
    userBid: String;
}

const onlineUsers = new Map<String, String>();
const rooms = new Map<String, String>();

const generateRoomId = (pairsId: Room) => `room-${pairsId.userAid}-${pairsId.userBid}`;

app.post("/internal/match-created", (req: Request, res: Response) => {
    const {userAid, userBid} = req.body;

    if (!userAid || !userBid) {
        return res.status(400).json({error : "Invalid payload structure"});
    }

    const RoomId = generateRoomId({userAid, userBid});

    const socketAid = onlineUsers.get(userAid);
    const socketBid = onlineUsers.get(userBid);

    io.to(socketAid).emit('match-found', `{RoomId: ${RoomId}}`);
    io.to(socketBid).emit('match-found', `{RoomId: ${RoomId}}`);

    res.status(201).json({ message: "Match processed successfully" });
});

io.on('connection', (socket: Socket) => {
    console.log(`user connected user id is ${socket.id}`);

    socket.on('register', (userId: String) => {
        console.log(`user ${userId} has been successfully registered`);
        onlineUsers.set(userId, socket.id);
        socket.emit('status', 'waiting for match to found ...');
    });

    socket.on('webrtc-offer', () => {

    })

    socket.on('webrtc-answer', () => {

    });

    socket.on('webrtc-condidate', () => {

    });

});

const PORT = 8080;

httpServer.listen(PORT, () => {
    console.log(`server start listening on port ${PORT}`);
});