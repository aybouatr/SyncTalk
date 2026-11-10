import { Phone, X } from 'lucide-react'
import type { AppNotification } from '../types/AppNotification'

export function IncomingCallCard({
  call,
  onAccept,
  onDecline,
}: {
  call: AppNotification
  onAccept: () => void
  onDecline: () => void
}) {
  const caller = call.caller

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={`${caller?.name ?? 'Someone'} wants to practice now`}
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-2xl"
      >
        <div className="relative mx-auto size-20">
          <span className="absolute inset-0 animate-ping rounded-full bg-indigo-200 opacity-60" />
          {caller?.avatarUrl ? (
            <img
              src={caller.avatarUrl}
              alt=""
              className="relative size-20 rounded-full object-cover"
            />
          ) : (
            <span className="relative grid size-20 place-items-center rounded-full bg-indigo-50 text-xl font-semibold text-indigo-800">
              {caller?.name.slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>

        <p className="mt-4 truncate text-lg font-semibold text-slate-900">{caller?.name}</p>
        <p className="mt-1 text-sm text-slate-500">wants to practice now</p>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onDecline}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <X className="size-4" />
            Cancel
          </button>
          <button
            type="button"
            autoFocus
            onClick={onAccept}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            <Phone className="size-4" />
            Accept
          </button>
        </div>
      </div>
    </div>
  )
}