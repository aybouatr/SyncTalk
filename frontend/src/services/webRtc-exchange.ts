import { io, type Socket } from "socket.io-client";
import { getAccessToken } from "./authStorage";
import type { MatchFound, CallHandlers, CallEndReason } from "../types/webRtcTypes";

let socket: Socket | null = null;
let pc: RTCPeerConnection | null = null;
let roomId: string | null = null;
let remoteStream: MediaStream | null = null;
let localStream: MediaStream | null = null;
let pendingIce: RTCIceCandidateInit[] = [];
let callHandlers: CallHandlers = {};
let recorder: MediaRecorder | null = null;
let chunks: Blob[] = [];


export function setCallHandlers(handlers: CallHandlers) {
    callHandlers = handlers;
}

export function setLocalMediaStream(stream: MediaStream | null) {
    localStream = stream;
}

export function startRecordingLocalStream(stream: MediaStream | null) {
    if (!stream) {
        console.warn("No local stream to record");
        return;
    }
    const audioStream = new MediaStream(stream?.getAudioTracks());

    const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"]
        .find((t) => MediaRecorder.isTypeSupported(t));

    recorder = new MediaRecorder(audioStream, mimeType ? { mimeType } : undefined);
    chunks = [];

    recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.start();
}

export function stopRecordingLocalStream(): Promise<Blob> {
    return new Promise((resolve) => {
        if (!recorder) 
            return resolve(new Blob());
        const r = recorder;
        r.onstop = () => resolve(new Blob(chunks, { type: r.mimeType }));
        r.stop();
        recorder = null;
    });
}


function endCall(reason?: CallEndReason) {
    if (!pc) 
        return;

    const peer = pc;
    pc = null;
    peer.onicecandidate = null;
    peer.ontrack = null;
    peer.onconnectionstatechange = null;
    peer.close();

    remoteStream = null;
    roomId = null;
    pendingIce = [];
    callHandlers.onRemoteStream?.(null);
    if (reason) 
        callHandlers.onCallEnded?.(reason);
}

// function getIceServers(): RTCIceServer[] {
//     const servers: RTCIceServer[] = [{ urls: "stun:stun.l.google.com:19302" }];
// //     // const { VITE_TURN_URL, VITE_TURN_USERNAME, VITE_TURN_CREDENTIAL } = import.meta.env;
// //     // if (VITE_TURN_URL) {
// //     //     servers.push({
// //     //         urls: VITE_TURN_URL,
// //     //         username: VITE_TURN_USERNAME,
// //     //         credential: VITE_TURN_CREDENTIAL,
// //     //     });
// //     // }
//     return servers;
// }

function getIceServers(): RTCIceServer[] {
    const host = import.meta.env.VITE_TURN_HOST;
    const port = import.meta.env.VITE_TURN_TLS_PORT;

    return [{
        urls: [`stuns:${host}:${port}`, `turns:${host}:${port}`],
        username: import.meta.env.VITE_TURN_USER,
        credential: import.meta.env.VITE_TURN_PASSWORD,
    }];
    // return [{
    //     urls: ["stuns:10.13.4.7:5349","turns:10.13.4.7:5349"],
    //     username: "turnuser",
    //     credential: "turnpassword",
    // }];
    // return [{
    //     urls: ["stun:10.13.3.2:3478", "turn:10.13.3.2:3478"],
    //     username: "turnuser",
    //     credential: "turnpassword",
    // }];
}

function failCall(error: unknown) {
    console.error("WebRTC call failed:", error);
    endCall("error");
    disconnectSignaling();
}

async function sendOffer(s: Socket, peer: RTCPeerConnection, room: string) {
    const offer = await peer.createOffer();
    if (pc !== peer) 
        return;

    await peer.setLocalDescription(offer);
    if (pc !== peer) 
        return;

    s.emit("webrtc-offer", { roomId: room, Offer: offer });
}

async function flushPendingIce(peer: RTCPeerConnection) {
    const candidates = pendingIce;
    pendingIce = [];
    await Promise.all(candidates.map((candidate) => peer.addIceCandidate(candidate)));
}

async function answerOffer(s: Socket, offer: RTCSessionDescriptionInit) {
    if (!pc || !roomId) 
        return;

    const peer = pc;
    const room = roomId;
    try {
        await peer.setRemoteDescription(offer);
        if (pc !== peer) return;

        await flushPendingIce(peer);
        if (pc !== peer) return;

        const answer = await peer.createAnswer();
        if (pc !== peer) return;

        await peer.setLocalDescription(answer);
        if (pc !== peer) return;

        s.emit("webrtc-answer", { roomId: room, Answer: answer });
    } catch (error) {
        if (pc === peer) failCall(error);
    }
}

async function startCall(s: Socket, { roomId: room, isInitiator, partnerId }: MatchFound) {
    endCall();

    const peer = new RTCPeerConnection({ iceServers: getIceServers() });
    pc = peer;
    roomId = room;
    callHandlers.onMatchFound?.(room);
    callHandlers.setPartnerId?.(partnerId);

    peer.onicecandidate = (e) => {
        if (e.candidate) 
            s.emit("webrtc-ice-candidate", { roomId: room, Ice: e.candidate });
    };

    peer.ontrack = (e) => {
        remoteStream = e.streams[0];
        callHandlers.onRemoteStream?.(remoteStream);
    };

    peer.onconnectionstatechange = () => {
        if (peer.connectionState === "connected") 
            callHandlers.onConnected?.();
        if (peer.connectionState === "failed") 
            endCall("connection-failed");
    };

    try {
        if (!localStream) {
            throw new Error("no local media stream");
        }
        const stream = localStream;
        stream.getTracks().forEach((track) => peer.addTrack(track, stream));
        if (isInitiator) {
            await sendOffer(s, peer, room);
        }
    } catch (error) {
        if (pc === peer) 
            failCall(error);
    }
}

export async function startDirectCall(roomIdToJoin: string, partnerId: number, isInitiator: boolean) {
    try {
        const s = await connectToSignalingServer();

        s.emit("join-direct-room", { roomId: roomIdToJoin });

        await startCall(s, {
            roomId: roomIdToJoin,
            isInitiator: isInitiator,
            partnerId: partnerId,
        });

        console.log(`Successfully joined direct call room: ${roomIdToJoin} (Initiator: ${isInitiator})`);
    } catch (error) {
        console.error("Failed to start direct call signaling:", error);
        failCall(error);
    }
}

function registerCallListeners(s: Socket) {
    s.on("match-found", (data: MatchFound) => {
        startCall(s, data);
    });

    s.on("webrtc-offer", (data) => {
        const { Offer } = data as { Offer: RTCSessionDescriptionInit };
        answerOffer(s, Offer);
    });

    s.on("webrtc-answer", async ({ Answer }: { Answer: RTCSessionDescriptionInit }) => {
        const peer = pc;
        if (!peer) 
            return;
        try {
            await peer.setRemoteDescription(Answer);
            if (pc === peer) 
                await flushPendingIce(peer);
        } catch (error) {
            if (pc === peer) failCall(error);
        }
    });

    s.on("webrtc-ice-candidate", async ({ Ice }: { Ice: RTCIceCandidateInit }) => {
        const peer = pc;
        if (!peer) 
            return;
        if (!peer.remoteDescription) {
            pendingIce.push(Ice);
            return;
        }
        try {
            await peer.addIceCandidate(Ice);
        } catch (error) {
            if (pc === peer) failCall(error);
        }
    });

    s.on("peer-left", () => {
        endCall("peer-left");
        console.log("peer-left");
    });

    s.on("disconnect", (reason) => {
        console.log("disconnect:", reason);
        endCall("signaling-lost");
    });

    s.io.on("reconnect_attempt", () => {
        s.io.opts.query = { token: getAccessToken() };
    });
}

export function connectToSignalingServer(): Promise<Socket> {
    if (socket?.connected) 
        return Promise.resolve(socket);

    const token = getAccessToken();
    if (!token) {
        return Promise.reject(new Error("Not logged in"));
    }

    if (!socket) {
        socket = io(window.location.origin, {
            path: "/ws/signaling",
            transports: ["websocket"],
            query: { token },
        });
        registerCallListeners(socket);
    }
    else if (!socket.active) {
        socket.io.opts.query = { token };
        socket.connect();
    }

    const s = socket;
    return new Promise((resolve, reject) => {
        const onConnect = () => {
            s.off("connect_error", onError);
            resolve(s);
        };
        const onError = (err: Error) => {
            s.off("connect", onConnect);
            reject(err);
        };
        s.once("connect", onConnect);
        s.once("connect_error", onError);
    });
}

export function disconnectSignaling() {
    console.log('websocket to the signaling server disconnected');
    endCall();
    socket?.disconnect();
    socket = null;
}