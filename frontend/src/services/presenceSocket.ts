import type { AppNotification } from '../types/AppNotification'
type Listener = (msg: AppNotification) => void

const RECONNECT_DELAY_MS = 5000

let ws: WebSocket | null = null
let wantConnected = false
let reconnectTimer: ReturnType<typeof setTimeout> | null = null

const listeners = new Map<string, Set<Listener>>()

const getChannelForMessage = (msg: any): string => {
  if (
    msg.type === 'partnerWannaSchedulePractice' ||
    msg.type === 'partnerWannaPracticeNow' ||
    msg.type === 'sessionReminder'
  ) {
    return 'notification'
  }
 
  if (typeof msg.type === 'string' && msg.type.includes(':')) {
    return msg.type.split(':')[0]
  }
  return 'general'
}

export function subscribe(channel: string, listener: Listener) {
  if (!listeners.has(channel)) listeners.set(channel, new Set())
  listeners.get(channel)!.add(listener)

  return () => {
    listeners.get(channel)?.delete(listener)
  }
}

export function connectToPresenceServer() {
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return

  wantConnected = true
  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }

  const socket = new WebSocket('ws://localhost:8080/presence')
  ws = socket

  socket.onmessage = (event) => {
    let msg: AppNotification
    try {
      msg = JSON.parse(event.data)
    } catch {
      return
    }

    const channel = getChannelForMessage(msg)
    listeners.get(channel)?.forEach((l) => l(msg))
  }

  socket.onclose = () => {
    if (ws !== socket) return
    ws = null
    if (wantConnected) {
      reconnectTimer = setTimeout(connectToPresenceServer, RECONNECT_DELAY_MS)
    }
  }

  socket.onerror = (e) => console.error('Presence socket error:', e)
}

export function disconnectFromPresenceServer() {
  wantConnected = false
  if (reconnectTimer) clearTimeout(reconnectTimer)
  reconnectTimer = null
  const socket = ws
  ws = null
  socket?.close()
}