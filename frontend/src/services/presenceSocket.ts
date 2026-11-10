type Message = { type: string; [key: string]: unknown }
type Listener = (msg: Message) => void

const RECONNECT_DELAY_MS = 5000

let ws: WebSocket | null = null
let wantConnected = false
let reconnectTimer: ReturnType<typeof setTimeout> | null = null

const listeners = new Map<string, Set<Listener>>()
const retained = new Map<string, Message>()

const namespaceOf = (type: string) => type.split(':')[0]

export function subscribe(namespace: string, listener: Listener) {
  if (!listeners.has(namespace)) listeners.set(namespace, new Set())
  listeners.get(namespace)!.add(listener)

  retained.forEach((msg) => {
    if (namespaceOf(msg.type) === namespace) listener(msg)
  })

  return () => {
    listeners.get(namespace)?.delete(listener)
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
    let msg: Message
    try {
      msg = JSON.parse(event.data)
    } catch {
      return
    }
    if (msg.type.endsWith(':snapshot')) 
      retained.set(msg.type, msg)
    listeners.get(namespaceOf(msg.type))?.forEach((l) => l(msg))
  }

  socket.onclose = () => {
    if (ws !== socket) return
    ws = null
    if (wantConnected) 
      reconnectTimer = setTimeout(connectToPresenceServer, RECONNECT_DELAY_MS)
  }

  socket.onerror = (e) => console.error('Presence socket error:', e)
}

export function disconnectFromPresenceServer() {
  wantConnected = false
  if (reconnectTimer) clearTimeout(reconnectTimer)
  reconnectTimer = null
  retained.clear()
  const socket = ws
  ws = null
  socket?.close()
}