import type { AppNotification } from '../types/AppNotification'

type Listener = (msg: AppNotification) => void

const RECONNECT_DELAY_MS = 5000

let ws: WebSocket | null = null
let wantConnected = false
let reconnectTimer: ReturnType<typeof setTimeout> | null = null

const listeners = new Map<string, Set<Listener>>()

const getChannelForMessage = (msg: any): string => {
  if (
    msg?.type === 'partnerWannaSchedulePractice' ||
    msg?.type === 'partnerWannaPracticeNow' ||
    msg?.type === 'sessionReminder' ||
    msg?.type === 'CallAccepted' ||
    msg?.type === 'CallDeclined' ||
    msg?.userId
  ) {
    return 'notification'
  }
 
  if (typeof msg?.type === 'string' && msg.type.includes(':')) {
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

// Pass the userId into the connection function
export function connectToPresenceServer(userId: string | number) {
  if (!userId) {
    console.error('Cannot connect to presence server: Missing userId')
    return
  }

  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return

  wantConnected = true
  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }

  // const token = getAccessToken()
  
  // FIXED URL: Matches FastAPI's @router.websocket("/ws/{user_id}")
  const wsUrl = `ws://localhost:8000/ws/${userId}` // Make sure port matches your FastAPI service port (e.g., 8000)
  console.log('Attempting to connect to presence WebSocket at:', wsUrl)

  const socket = new WebSocket(wsUrl)
  ws = socket

  socket.onopen = () => {
    console.log('✅ Presence WebSocket connected successfully!')
  }

  socket.onmessage = (event) => {
    console.log('📥 RAW WebSocket Message received from backend:', event.data)

    let msg: AppNotification
    try {
      msg = JSON.parse(event.data)
    } catch (err) {
      console.error('❌ Failed to parse WebSocket message as JSON:', err)
      return
    }

    const channel = getChannelForMessage(msg)
    console.log(`🔀 Routed message to channel [${channel}]`, msg)

    listeners.get(channel)?.forEach((l) => {
      try {
        l(msg)
      } catch (listenerErr) {
        console.error('❌ Error in notification listener:', listenerErr)
      }
    })
  }

  socket.onclose = (event) => {
    console.warn('⚠️ Presence WebSocket closed:', event.code, event.reason)
    if (ws !== socket) return
    ws = null
    if (wantConnected) {
      reconnectTimer = setTimeout(() => connectToPresenceServer(userId), RECONNECT_DELAY_MS)
    }
  }

  socket.onerror = (e) => {
    console.error('❌ Presence WebSocket error:', e)
  }
}

export function disconnectFromPresenceServer() {
  wantConnected = false
  if (reconnectTimer) clearTimeout(reconnectTimer)
  reconnectTimer = null
  const socket = ws
  ws = null
  socket?.close()
}