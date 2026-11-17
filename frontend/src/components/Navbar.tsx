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
import VideoCall from './VideoCall'
import AiFeedback from './ai-feedback'
import type { DirectCallParams } from '../hooks/useVideo'
import { acceptCallNotification, declineCallNotification } from '../services/CallActions'
import { ProfileAvatar } from './ProfileAvatar'
import { WaitingUi } from './WaitingAiFeedbacKView'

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
  const [directCall, setDirectCall] = useState<DirectCallParams | null>(null)
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false)
  const [waitingForFeedback, setWaitingForFeedback] = useState(false)
  const { data: user, isLoading: isUserLoading, error: userError } = useUserData()

  useEffect(() => {
    const fetchNotifications = async () => {
      const response = await fetchWithRefresh('/api/notifications', { 
        method: 'GET',
      })

      if (!response.ok) {
        throw new Error('Failed to fetch notifications')
      }
      if (response.status === 204) {
        return
      }

      const data: AppNotification[] = await response.json()
      setNotifications(data)
    }

    fetchNotifications()
  }, [])
  
  useEffect(() => {
    return subscribe('notification', (newNotification: AppNotification) => {
      setNotifications((prev) => [newNotification, ...prev])

      if (newNotification.type === 'partnerWannaPracticeNow') {
        setIncomingCall(newNotification)
      } else if (newNotification.type === 'CallAccepted') {
        const roomId = newNotification.roomId
        if (roomId) {
          setDirectCall({ roomId, partnerId: newNotification.callerId!, isInitiator: true })
        }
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
      prev.map((n) => (ids.includes(n.id!) ? { ...n, read: true } : n))
    )
  }, [])

  const markAsRead = async (id: number | null) => {
    if (!id) return
    applyRead([id])
    try {
      await fetchWithRefresh(`/api/notifications/${id}/read`, { method: 'PATCH' })
    } catch (err) {
      console.error('Failed to mark notification as read', err)
    }
  }

  const acceptCall = async () => {
    if (!incomingCall) return
    markAsRead(incomingCall.id!)
    try {
      const roomId = await acceptCallNotification(Number(incomingCall.callerId), Number(incomingCall.user_id))
      setDirectCall({ roomId, partnerId: incomingCall.callerId!, isInitiator: false })
    } catch (err) {
      console.error('Failed to accept call', err)
    } finally {
      setIncomingCall(null)
    }
  }

  const declineCall = async () => {
    if (!incomingCall) return
    markAsRead(incomingCall.id!)
    try {
      const message = await declineCallNotification(Number(incomingCall.callerId), Number(incomingCall.user_id))
      console.log('Call declined:', message)
    } catch (err) {
      console.error('Failed to decline call', err)
    } finally {
      setIncomingCall(null)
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
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center px-5 py-3 sm:px-8 md:h-20 md:flex-nowrap md:py-0">
        <Link to="/" className="group flex cursor-pointer items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-sm font-extrabold text-white shadow-md shadow-indigo-600/25 transition-transform group-hover:scale-105">
            ST
          </div>
          <div>
            <span className="block text-xl font-bold leading-none sm:text-2xl tracking-tight text-slate-900">
              SyncTalk
            </span>
            <span className="mt-1 block text-[10px] font-extrabold uppercase tracking-wider text-indigo-600">
              PEER EXCHANGE
            </span>
          </div>
        </Link>

        <ul className="order-3 mt-3 flex w-full items-center gap-6 overflow-x-auto border-t border-slate-100 pt-2 md:order-none md:ml-auto md:mt-0 md:w-auto md:gap-8 md:overflow-visible md:border-0 md:pt-0">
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

        <div className="ml-auto flex shrink-0 items-center gap-3 sm:gap-5 md:ml-12">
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
              <ProfileAvatar
                src={user?.pathToProfileImage}
                alt={user ? `${user.firstName ?? "User"}'s profile` : "Profile"}
                className="size-full object-cover"
              />
            </span>
            <ChevronDown className="size-4 text-slate-500" />
          </NavLink>

          <button
            type="button"
            onClick={logout}
            aria-label="Logout"
            className="grid size-9 place-items-center text-slate-500 transition-colors hover:text-red-600 md:hidden"
          >
            <LogOut className="size-5" />
          </button>
        </div>
      </nav>

      <button
        type="button"
        onClick={logout}
        className="absolute right-16 top-1/2 hidden -translate-y-1/2 items-center gap-2 md:flex text-sm font-medium text-slate-500 transition-colors hover:text-red-600"
      >
        <LogOut className="size-4" />
        Logout
      </button>

      {directCall && (
        <VideoCall
          direct={directCall}
          onClose={() => setDirectCall(null)}
          openFeedback={() => setIsFeedbackOpen(true)}
          onWaitingChange={setWaitingForFeedback}
        />
      )}
      {isFeedbackOpen && <AiFeedback onClose={() => setIsFeedbackOpen(false)} />}
      {waitingForFeedback && <WaitingUi />}
    </header>
  )
}