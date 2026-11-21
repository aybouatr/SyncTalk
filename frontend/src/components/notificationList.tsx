import { useNavigate } from 'react-router-dom'
import type { AppNotification } from '../types/AppNotification'
import { formatTimeAgo } from '../utils/formatTimeAgo'
import type { SessionStatus } from './ScheduledSessionsView'

const STATUS_BY_TYPE: Record<string, SessionStatus> = {
  partnerWannaSchedulePractice: 'pending',
  scheduledPracticeAccepted:   'upcoming',
  scheduledPracticeDeclined:   'cancelled',
  sessionReminder:             'upcoming',
  sessionReady:                'upcoming',
  sessionMissed:               'missed',
}


export function NotificationsDropdown({
  notifications,
  onRead,
  onClose,
}: {
  notifications: AppNotification[]
  onRead: (id: number) => void
  onClose?: () => void
}) {
  const navigate = useNavigate()

  const handleClick = (n: AppNotification) => {
    onRead(n.id!)
    
    if (
        n.type === 'partnerWannaSchedulePractice' || 
        n.type === 'scheduledPracticeAccepted' || 
        n.type === 'scheduledPracticeDeclined' ||
        n.type === 'sessionReminder' || 
        n.type === 'sessionReady' ||
        n.type === 'sessionMissed'
      ) {
        onClose?.()
        navigate(`/sessions?status=${STATUS_BY_TYPE[n.type]}`)
    }
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="absolute right-16 top-20 z-50 w-96 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg"
    >
      <div className="border-b border-slate-200 p-4">
        <h3 className="text-sm font-semibold text-indigo-700">Notifications</h3>
      </div>
      <ul className="max-h-72 divide-y divide-slate-200 overflow-y-auto">
        {notifications.map((n) => (
          <li
            key={n.id}
            onClick={() => handleClick(n)}
            className={`cursor-pointer px-4 py-3 hover:bg-slate-50 ${
              n.read ? '' : 'bg-indigo-50/60'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-2">
                <span
                  className={`mt-1.5 size-2 shrink-0 rounded-full ${
                    n.read ? 'bg-transparent' : 'bg-indigo-600'
                  }`}
                />
                <div>
                  <p
                    className={`text-sm text-indigo-700 ${
                      n.read ? 'font-medium' : 'font-semibold'
                    }`}
                  >
                    {n.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{n.description}</p>
                </div>
              </div>
              <div className="ml-2 flex shrink-0 items-center gap-2">
                <span className="text-xs text-slate-400">{formatTimeAgo(n.created_at)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}