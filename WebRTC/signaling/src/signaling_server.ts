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
    userAId: string;
    userBId: string;
}

const onlineUsers = new Map<string, string>();
const rooms = new Map<string, Room>();

const generateRoomId = (pairsId: Room) => `room-${pairsId.userAId}-${pairsId.userBId}`;

app.post("/internal/match-created", (req: Request, res: Response) => {
    const {userAId, userBId} = req.body;

    if (!userAId || !userBId) {
        return res.status(400).json({error : "Invalid payload structure"});
    }

    const roomId = generateRoomId({userAId, userBId});

    rooms.set(roomId, {userAId, userBId});

    const socketAid = onlineUsers.get(userAId);
    const socketBid = onlineUsers.get(userBId);

    if (socketAid) {
        const sock_clientA = io.sockets.sockets.get(socketAid);
        if (sock_clientA) {
            sock_clientA.join(roomId);
        }
        io.to(socketAid).emit('match-found', { roomId });
        io.to(socketAid).emit('status', `roomid is ${roomId}`);
    }
    if (socketBid) {
        const sock_clientB = io.sockets.sockets.get(socketBid);
        if (sock_clientB) {
            sock_clientB.join(roomId);
        }
        io.to(socketBid).emit('match-found', { roomId }); 
        io.to(socketBid).emit('status', `roomid is ${roomId}`);
    }


    res.status(201).json({ message: "Match processed successfully" });
});

io.on('connection', (socket: Socket) => {
    console.log(`user connected user id is ${socket.id}`);

    socket.on('register', (data : { userId: string }) => {
        console.log(`user ${data.userId} has been successfully registered`);
        onlineUsers.set(data.userId, socket.id);
        socket.emit('status', `user ${socket.id} waiting for match to found ...`);
    });


    socket.on('chat-test', (data: { roomId : string, msg : string }) => {
        if (!data.roomId) {
            console.log('umdifind');
            return ;
        }
        console.log(`server recieve room id ${data.roomId}`);
        socket.to(data.roomId).emit('chat-test' ,data.msg);
    });

    socket.on('webrtc-offer', (data: { roomId: string; Offer: any }) => {
        socket.to(data.roomId).emit('webrtc-offer', {
            Offer : data.Offer,
            SenderId : socket.id
        });
    });

    socket.on('webrtc-answer', (data: { roomId: string, Answer : any}) => {
        socket.to(data.roomId).emit('webrtc-answer', {
            Answer : data.Answer,
            SenderId : socket.id
        });
    });

    socket.on('webrtc-ice-condidate', (data: {roomId: string, Ice: any}) => {
        socket.to(data.roomId).emit('webrtc-ice-condidate', {
            Ice : data.Ice,
            SenderId : socket.id
        });
    });

    socket.on('disconnect', (userId : string) => {
        console.log(`user ${socket.id} disconnected`);
        onlineUsers.delete(userId);
        // i have to call saad's api to tell him that this user avialable for another match (add it to the waiting room again) 
    });
});

const PORT = 8080;

httpServer.listen(PORT, () => {
    console.log(`server start listening on port ${PORT}`);
});