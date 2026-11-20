import type { AppNotification } from '../types/AppNotification'
import type { presenceNotificationType } from '../types/PresenceNtification'
import { getAccessToken } from './authStorage'

type ChannelMessages = {
  notification: AppNotification
  presence: presenceNotificationType
}

type Channel = keyof ChannelMessages
type Listener = (msg: any) => void

const RECONNECT_DELAY_MS = 5000

let ws: WebSocket | null = null
let wantConnected = false
let reconnectTimer: ReturnType<typeof setTimeout> | null = null
let connectionPromise: Promise<void> | null = null

const listeners = new Map<string, Set<Listener>>()

const getChannelForMessage = (msg: any): string => {
  if (
    msg?.type === 'partnerWannaSchedulePractice' ||
    msg?.type === 'partnerWannaPracticeNow' ||
    msg?.type === 'scheduledPracticeAccepted' ||
    msg?.type === 'scheduledPracticeDeclined' ||
    msg?.type === 'partnerCancledPractice' ||
    msg?.type === 'sessionReminder' ||
    msg?.type === 'sessionReady' ||
    msg?.type === 'sessionMissed' ||
    msg?.type === 'CallAccepted' ||
    msg?.type === 'CallDeclined' ||
    msg?.type === 'CallCancelled' ||
    msg?.userId
  ) {
    return 'notification'
  }

  if (typeof msg?.type === 'string' && msg.type.includes(':')) {
    return msg.type.split(':')[0]
  }
  return 'general'
}

export function subscribe<C extends Channel>(channel: C, listener: (msg: ChannelMessages[C]) => void) {
  if (!listeners.has(channel)) 
    listeners.set(channel, new Set())
  listeners.get(channel)!.add(listener)

  return () => {
    listeners.get(channel)?.delete(listener)
  }
}

const createSocketUrl = (): string => {
  const token = getAccessToken();
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const socketUrl = `${protocol}//${window.location.host}/ws/presence?token=${token}`;
  return socketUrl;
};

const handleSocketMessage = (event: MessageEvent) => {
  console.log('RAW WebSocket Message received from backend:', event.data);

  let msg: AppNotification;
  try {
    msg = JSON.parse(event.data);
  } catch (err) {
    console.error('Failed to parse WebSocket message as JSON:', err);
    return;
  }

  const channel = getChannelForMessage(msg);
  console.log(`Routed message to channel [${channel}]`, msg);

  listeners.get(channel)?.forEach((l) => {
    try {
      l(msg);
    } catch (listenerErr) {
      console.error('Error in notification listener:', listenerErr);
    }
  });
};

const createConnectionPromise = (socket: WebSocket): Promise<void> => {
  return new Promise<void>((resolve, reject) => {
    socket.onopen = () => {
      console.log('Presence WebSocket connected successfully!');
      connectionPromise = null;
      resolve();
    };

    socket.onerror = () => {
      console.error('Presence WebSocket error');
      connectionPromise = null;
      reject(new Error('Presence WebSocket connection failed'));
    };

    socket.onclose = (event) => {
      console.warn('Presence WebSocket closed:', event.code, event.reason);
      if (connectionPromise) {
        connectionPromise = null;
        reject(new Error('Presence WebSocket closed before connecting'));
      }
      if (ws !== socket) return;
      ws = null;
      if (wantConnected) {
        reconnectTimer = setTimeout(() => connectToPresenceServer(), RECONNECT_DELAY_MS);
      }
    };
  });
};

export function connectToPresenceServer(): Promise<void> {
  if (ws?.readyState === WebSocket.OPEN) return Promise.resolve();
  if (ws?.readyState === WebSocket.CONNECTING && connectionPromise) return connectionPromise;

  wantConnected = true;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  const socket = new WebSocket(createSocketUrl());
  ws = socket;

  socket.onmessage = handleSocketMessage;
  connectionPromise = createConnectionPromise(socket);

  return connectionPromise;
}

export function disconnectFromPresenceServer() {
  wantConnected = false
  if (reconnectTimer) clearTimeout(reconnectTimer)
  reconnectTimer = null
  const socket = ws
  ws = null
  socket?.close()
}