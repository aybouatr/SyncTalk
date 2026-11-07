export type MatchFound = { 
    roomId: string; 
    isInitiator: boolean 
};

export type CallEndReason = "peer-left" | "signaling-lost" | "connection-failed" | "error";

export type CallHandlers = {
    onMatchFound?: (sessionId: string) => void;
    onRemoteStream?: (stream: MediaStream | null) => void;
    onConnected?: () => void;
    onCallEnded?: (reason: CallEndReason) => void;
};
