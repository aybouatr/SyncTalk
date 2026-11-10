import { Link, NavLink } from 'react-router-dom'
import { Bell, ChevronDown, LogOut } from 'lucide-react'
import { logout } from '../services/logout'
import { useCallback, useEffect, useState } from 'react'
import type { AppNotification } from '../types/AppNotification'
import { NotificationsDropdown } from './notificationList'
import { IncomingCallCard } from './IncomingCallCard'
import { subscribe } from '../services/presenceSocket'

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

export default function Navbar() {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [incomingCall, setIncomingCall] = useState<AppNotification | null>(null)

  const unreadCount = notifications.filter((n) => !n.read).length

  const applyRead = useCallback((ids: number[]) => {
    setNotifications((prev) =>
      prev.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n))
    )
  }, [])

  // const applyUnread = useCallback((ids: number[]) => {
  //   setNotifications((prev) =>
  //     prev.map((n) => (ids.includes(n.id) ? { ...n, read: false } : n))
  //   )
  // }, [])

  const markAsRead = async (id: number) => {
    applyRead([id]);
    // try {
    //   const res = await fetch(`/api/notifications/${id}/read`, { method: 'PATCH', credentials: 'include' })
    //   if (!res.ok) throw new Error()
    // } catch {
    //   applyUnread([id])
    // }
  }

  const acceptCall = () => {
    if (!incomingCall) return
    markAsRead(incomingCall.id)
    setIncomingCall(null)
    // later: POST /calls/:id/accept, then navigate to the call page
  }

  const declineCall = () => {
    if (!incomingCall) return
    markAsRead(incomingCall.id)
    setIncomingCall(null)
    // later: POST /calls/:id/decline
  }

  useEffect(() => {
    return subscribe('notifications', (msg) => {
      switch (msg.type) {
        case 'notifications:snapshot':
          setNotifications(msg.notifications as AppNotification[])
          break
        case 'notifications:new': {
          const n = msg.notification as AppNotification
          setNotifications((prev) => [n, ...prev])
          if (n.type === 'partnerWannaPracticeNow') setIncomingCall(n)
          break
        }
        case 'notifications:read':
          applyRead(msg.ids as number[])
          break
      }
    })
  }, [applyRead])

  useEffect(() => {
    if (!isNotificationsOpen) return

    const handleClickOutside = () => setIsNotificationsOpen(false)

    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [isNotificationsOpen])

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
            <span className="grid size-10 place-items-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-800">
              ST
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