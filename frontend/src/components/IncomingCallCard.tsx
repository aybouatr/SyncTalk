import { Phone, X, Star, Flag, ArrowLeftRight } from 'lucide-react'
import type { AppNotification } from '../types/AppNotification'
import { usePartnerById } from '../services/user-partners.API'
import { LoadingError } from './LoadingError'
import { ProfileAvatar } from './ProfileAvatar'
import Loading from './LoadingData'

interface IncomingCallCardProps {
  call: AppNotification
  onAccept: () => void
  onDecline: () => void
}

export function IncomingCallCard({ call, onAccept, onDecline }: IncomingCallCardProps) {
  const { data: caller, isLoading, isError } = usePartnerById(call.callerId ?? 0)

  if (isLoading) {
    return <Loading message="Loading caller data..." />
  }

  if (isError || !caller) {
    return (<LoadingError message="Failed to load caller data..." />)
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={`${caller.userName} wants to practice now`}
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-2xl"
      >
        <div className="relative mx-auto size-20">
          <span className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-indigo-200 opacity-60 motion-reduce:animate-none" />
          <ProfileAvatar
            src={caller.pathToProfileImage}
            alt={`${caller.userName}'s profile`}
            className="relative size-20 rounded-full object-cover"
          />
        </div>

        <p className="mt-4 truncate text-lg font-semibold text-slate-900">{caller.userName}</p>
        <p className="mt-1 text-sm text-slate-500">wants to practice now</p>

        <div className="mt-3 flex items-center justify-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <Flag size={13} aria-hidden="true" />
            {caller.nationality}
          </span>
          {caller.mutualRating != null && (
            <span className="inline-flex items-center gap-1 font-medium text-amber-600" title="Mutual rating">
              <Star size={13} className="fill-amber-400 text-amber-400" aria-hidden="true" />
              {caller.mutualRating.toFixed(1)}
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            {caller.nativeLanguage} · Native
          </span>
          <ArrowLeftRight size={12} className="shrink-0 text-slate-400" aria-hidden="true" />
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            {caller.targetLanguage} · {caller.languageLevel}
          </span>
        </div>

        {caller.preferredTopicsToDiscuss && (
          <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-[#5576b5]">
            {caller.preferredTopicsToDiscuss}
          </p>
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onDecline}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <X className="size-4" />
            Decline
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