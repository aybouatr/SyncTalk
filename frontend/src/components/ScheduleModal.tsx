import { useState } from 'react'
import { CalendarClock, X } from 'lucide-react'

interface ScheduleModalProps {
  partner: string
  onClose: () => void
  onSubmit: (data: { startAtISO: string }) => void
}

export default function ScheduleModal({ partner, onClose, onSubmit }: ScheduleModalProps) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [error, setError] = useState('')

  const today = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local time
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const start = new Date(`${date}T${time}`) // read as the user's local time
    if (Number.isNaN(start.getTime())) return setError('Pick a date and time.')
    if (start.getTime() < Date.now() + 0.5 * 60_000) return setError('Pick a time at least 5 minutes from now.')

    onSubmit({ startAtISO: start.toISOString() }) // ISO string is UTC
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900">
            <CalendarClock className="size-5 text-indigo-700" />
            Schedule a session
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-700">
            <X className="size-5" />
          </button>
        </div>

        <p className="mt-4 rounded-lg bg-indigo-50/60 px-3 py-2 text-sm text-slate-700">
          Scheduling with <strong className="font-semibold text-slate-900">{partner}</strong>
        </p>

        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="date" className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Date</label>
              <input
                id="date" type="date" min={today} value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-indigo-50/60 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="time" className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Time</label>
              <input
                id="time" type="time" value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-indigo-50/60 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <p className="text-xs text-slate-500">7-minute session • your time zone: {timeZone}</p>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Cancel
          </button>
          <button type="submit"
            className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-indigo-800">
            Send request
          </button>
        </div>
      </form>
    </div>
  )
}