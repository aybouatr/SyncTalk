import {  ArrowLeftRight, MessageSquare, Video,  Bookmark, Star, CalendarClock} from 'lucide-react'

export interface Partner {
  userName: string
  is_online: boolean
  nativeLanguage: string
  targetLanguage: string
  languageLevel: string
  mutualRating: number
  preferredTopicsToDiscuss: string
  interest: string[]
}

interface PartnerCardProps extends Partner {
  onSchedule: (partnerName: string) => void
}

const AVATAR_COLORS = [
  'from-indigo-500 to-indigo-700',
  'from-emerald-500 to-emerald-700',
  'from-amber-500 to-orange-700',
  'from-rose-500 to-rose-700',
  'from-sky-500 to-sky-700',
]

const initials = (name: string) =>
  name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

export default function PartnerCard({
  userName,
  is_online,
  nativeLanguage,
  targetLanguage,
  languageLevel,
  mutualRating,
  preferredTopicsToDiscuss,
  interest,
  onSchedule,
}: PartnerCardProps) {
  const color = AVATAR_COLORS[userName.length % AVATAR_COLORS.length]

  return (
    <article className="flex min-w-0 flex-col rounded-xl border 
    border-slate-100 bg-white p-5 shadow-sm">
      {/* top row: avatar, name, status, rating, bookmark */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative shrink-0">
            <div
              className={`grid size-11 place-items-center 
                rounded-full bg-gradient-to-br text-sm font-bold text-white ${color}`}
            >
              {initials(userName)}
            </div>
            <span
              className={`absolute -bottom-0.5 -right-0.5 size-3 
                rounded-full border-2 border-white ${
                is_online ? 'bg-emerald-500' : 'bg-slate-300'
              }`}
            />
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <h3 className="truncate text-base font-bold text-slate-900">{userName}</h3>
            {is_online ? (
              <span className="shrink-0 rounded-full bg-emerald-50 
              px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                Online Now
              </span>
            ) : (
              <span className="shrink-0 rounded-full bg-slate-100 px-2
               py-0.5 text-[10px] font-bold text-slate-500">
                Offline
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md border 
          border-slate-200 px-2 py-1 text-xs font-bold text-slate-800">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {mutualRating.toFixed(1)}
          </span>
          <button
            type="button"
            aria-label={`Bookmark ${userName}`}
            className="grid size-7 cursor-pointer place-items-center rounded-md 
            text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
          >
            <Bookmark className="size-4" />
          </button>
        </div>
      </div>

      {/* languages */}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-600">
        <span
          title={nativeLanguage}
          className="rounded bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-700"
        >
          {nativeLanguage}
        </span>
        <span>Native</span>
        <ArrowLeftRight className="size-3.5 text-slate-400" />
        <span
          title={targetLanguage}
          className="rounded bg-indigo-50 px-1.5 py-0.5 font-bold text-indigo-700"
        >
          {targetLanguage} {languageLevel}
        </span>
        <span>Learning</span>
      </div>

      {/* interests + topics */}
      <div className="mt-4 rounded-lg border border-indigo-100 bg-indigo-50/50 px-3 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 
          text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <MessageSquare className="size-3.5" />
            Interests
          </span>
          {interest.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-indigo-100 px-2 py-0.5 
              text-[10px] font-semibold text-indigo-700"
            >
              {tag}
            </span>
          ))}
        </div>
        <p className="mt-2 text-xs italic leading-relaxed 
        text-slate-600 first-letter:uppercase">
          {preferredTopicsToDiscuss}
        </p>
      </div>

      {/* action */}
      <div className="mt-auto flex justify-end pt-4">
        {is_online ? (
          <button
            type="button"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-700 
            px-4 py-2 text-xs font-semibold text-white shadow-md transition-colors hover:bg-indigo-800"
          >
            <Video className="size-4" />
            Call Now
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSchedule(userName)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg 
            border border-indigo-100 bg-indigo-50 px-4 py-2 text-xs font-semibold 
            text-slate-800 transition-colors hover:bg-indigo-100"
          >
            <CalendarClock className="size-4 text-indigo-700" />
            Schedule Call
          </button>
        )}
      </div>
    </article>
  )
}