import { Link, NavLink } from 'react-router-dom'
import { Bell, ChevronDown, LogOut } from 'lucide-react'
import { logout } from '../services/logout'
import { useCallback, useEffect, useState } from 'react'
import type { AppNotification } from '../types/AppNotification'
import { NotificationsDropdown } from './notificationList'
import { IncomingCallCard } from './IncomingCallCard'
import { subscribe } from '../services/presenceSocket'
import { fetchWithRefresh } from '../services/fetchWithRefresh'
import { useUserData } from '../services/student.Api'
import Loading from './LoadingData'
import { LoadingError } from './LoadingError'
import { startDirectCall } from '../services/webRtc-exchange'

const RING_WINDOW_MS = 60_000

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/sessions', label: 'Sessions' },
  { to: '/progress', label: 'Progress' },
  { to: '/partners', label: 'Partners' },
]

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap border-b-2 px-1 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'border-indigo-700 text-slate-900'
      : 'border-transparent text-slate-500 hover:text-indigo-700'
  }`

async function acceptCallNotification(requesterUserId: number, targetUserId: number): Promise<string> {
  const response = await fetchWithRefresh('/api/call/accept', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requesterUserId, targetUserId }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.message || `Failed to accept call (${response.status})`)
  }

  const data = await response.json()
  return data.roomId
}

async function declineCallNotification(requesterUserId: number, targetUserId: number): Promise<string> {
  const response = await fetchWithRefresh('/api/call/decline', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requesterUserId, targetUserId }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.message || `Failed to decline call (${response.status})`)
  }

  const data = await response.json()
  return data.message
}

export default function Navbar() {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [incomingCall, setIncomingCall] = useState<AppNotification | null>(null)
  const { data: user, isLoading: isUserLoading, error: userError } = useUserData()

  // Live notifications pushed by the presence service
  useEffect(() => {
    return subscribe('notification', (incoming: AppNotification) => {
      // pushed notifications have no stored id yet, so give them a temporary one
      const newNotification: AppNotification = { ...incoming, id: incoming.id ?? Date.now() }

      setNotifications((prev) => [newNotification, ...prev])

      // if createdAt is missing or invalid, treat the notification as fresh instead of hiding the call
      const created = new Date(newNotification.createdAt).getTime()
      const isFresh = Number.isNaN(created) || Date.now() - created < RING_WINDOW_MS

      console.log('Received notification:', newNotification, 'Is fresh:', isFresh)

      if (!isFresh) return

      switch (newNotification.type) {
        case 'partnerWannaPracticeNow':
          setIncomingCall(newNotification)
          break

        case 'CallAccepted':
          if (newNotification.roomId && newNotification.callerId) {
            startDirectCall(newNotification.roomId, newNotification.callerId, true)
          }
          break

        case 'CallDeclined':
          setIncomingCall(null)
          break
      }
    })
  }, [])

  useEffect(() => {
    if (!isNotificationsOpen) return
    const handleClickOutside = () => setIsNotificationsOpen(false)
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [isNotificationsOpen])

  const unreadCount = notifications.filter((n) => !n.read).length

  const applyRead = useCallback((ids: number[]) => {
    setNotifications((prev) =>
      prev.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n))
    )
  }, [])

  const markAsRead = async (id: number) => {
    applyRead([id])
    try {
      // no stored notifications yet, so this returns 404 for now (fetch doesn't throw on 404)
      await fetchWithRefresh(`/api/notifications/${id}/read`, { method: 'PATCH' })
    } catch (err) {
      console.error('Failed to mark notification as read', err)
    }
  }

  const acceptCall = async () => {
    if (!incomingCall?.callerId) return
    const call = incomingCall
    markAsRead(call.id)
    setIncomingCall(null)

    try {
      const roomId = await acceptCallNotification(call.callerId!, call.userId)
      startDirectCall(roomId, call.callerId!, false)
    } catch (err) {
      console.error('Failed to accept call', err)
    }
  }

  const declineCall = async () => {
    if (!incomingCall?.callerId) return
    const call = incomingCall
    markAsRead(call.id)
    setIncomingCall(null)

    try {
      const message = await declineCallNotification(call.callerId!, call.userId)
      console.log('Call declined:', message)
    } catch (err) {
      console.error('Failed to decline call', err)
    }
  }

  if (isUserLoading) {
    return <Loading message="Loading user data..." />
  }

  if (userError || !user) {
    return <LoadingError message="Error loading user data." />
  }

  return (
    <header className="relative bg-white">
      <nav className="mx-auto flex h-20 max-w-7xl items-center px-5 sm:px-8">
        <Link to="/" className="group flex cursor-pointer items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-sm font-extrabold text-white shadow-md shadow-indigo-600/25 transition-transform group-hover:scale-105">
            ST
          </div>
          <div>
            <span className="block text-2xl font-bold leading-none tracking-tight text-slate-900">
              SyncTalk
            </span>
            <span className="mt-1 block text-[10px] font-extrabold uppercase tracking-wider text-indigo-600">
              PEER EXCHANGE
            </span>
          </div>
        </Link>

        <ul className="ml-auto flex items-center gap-8">
          {links.map(({ to, label, end }) => (
            <li key={to}>
              <NavLink to={to} end={end} className={linkClass}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        {isNotificationsOpen && (
          <NotificationsDropdown
            notifications={notifications}
            onRead={markAsRead}
            onClose={() => setIsNotificationsOpen(false)}
          />
        )}

        {incomingCall && (
          <IncomingCallCard call={incomingCall} onAccept={acceptCall} onDecline={declineCall} />
        )}

        <div className="ml-12 flex shrink-0 items-center gap-5">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setIsNotificationsOpen((prev) => !prev)
            }}
            type="button"
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
            className="relative grid size-9 place-items-center text-slate-700 hover:text-indigo-700"
          >
            <Bell className="size-5" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[11px] font-semibold leading-5 text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <NavLink to="/profile" aria-label="Open profile" className="flex items-center gap-2">
            <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-indigo-50 text-xs font-semibold text-indigo-800">
              <img
                src={user.pathToProfileImage || '/profile.png'}
                alt={`${user.firstName ?? 'User'}'s profile`}
                className="size-full object-cover"
              />
            </span>
            <ChevronDown className="size-4 text-slate-500" />
          </NavLink>
        </div>
      </nav>

      <button
        type="button"
        onClick={logout}
        className="absolute right-16 top-1/2 flex -translate-y-1/2 items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-red-600"
      >
        <LogOut className="size-4" />
        Logout
      </button>
    </header>
  )
}