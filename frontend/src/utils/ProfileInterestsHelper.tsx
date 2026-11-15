import type { Interest } from "../hooks/useProfileInterests";

type InterestStyle = {
  titleColor: string;
  activeBorder: string;
  activeBg: string;
  softBg: string;
};

const FALLBACK_ICON = "🎯";

const STYLE_BY_NAME: Record<string, InterestStyle> = {
  "language exchange": { titleColor: "text-indigo-600", activeBorder: "border-indigo-500", activeBg: "bg-indigo-500", softBg: "bg-indigo-50" },
  swimming: { titleColor: "text-sky-600", activeBorder: "border-sky-500", activeBg: "bg-sky-500", softBg: "bg-sky-50" },
  football: { titleColor: "text-green-600", activeBorder: "border-green-500", activeBg: "bg-green-500", softBg: "bg-green-50" },
  basketball: { titleColor: "text-orange-600", activeBorder: "border-orange-500", activeBg: "bg-orange-500", softBg: "bg-orange-50" },
  tennis: { titleColor: "text-yellow-600", activeBorder: "border-yellow-500", activeBg: "bg-yellow-500", softBg: "bg-yellow-50" },
  running: { titleColor: "text-rose-600", activeBorder: "border-rose-500", activeBg: "bg-rose-500", softBg: "bg-rose-50" },
  cycling: { titleColor: "text-teal-600", activeBorder: "border-teal-500", activeBg: "bg-teal-500", softBg: "bg-teal-50" },
  gym: { titleColor: "text-violet-600", activeBorder: "border-violet-500", activeBg: "bg-violet-500", softBg: "bg-violet-50" },
  yoga: { titleColor: "text-purple-600", activeBorder: "border-purple-500", activeBg: "bg-purple-500", softBg: "bg-purple-50" },
  padel: { titleColor: "text-lime-600", activeBorder: "border-lime-500", activeBg: "bg-lime-500", softBg: "bg-lime-50" },
  hiking: { titleColor: "text-emerald-600", activeBorder: "border-emerald-500", activeBg: "bg-emerald-500", softBg: "bg-emerald-50" },
};

const FALLBACK_STYLE: InterestStyle = {
  titleColor: "text-slate-600",
  activeBorder: "border-slate-500",
  activeBg: "bg-slate-500",
  softBg: "bg-slate-50",
};

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}

type InterestCardProps = {
  interest: Interest;
  isActive: boolean;
  isDisabled: boolean;
  onToggle: (value: number) => void;
};

export default function InterestCard({ interest, isActive, isDisabled, onToggle }: InterestCardProps) {
  const style = STYLE_BY_NAME[interest.name.toLowerCase()] ?? FALLBACK_STYLE;

  return (
    <button
      type="button"
      onClick={() => onToggle(interest.valueToExtractInterests)}
      aria-pressed={isActive}
      disabled={isDisabled}
      className={`flex items-center gap-4 rounded-2xl border-2 px-4 py-3.5 text-left transition motion-safe:active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${
        isActive
          ? `${style.activeBorder} ${style.softBg} shadow-md`
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${style.softBg}`}
      >
        {interest.icon || FALLBACK_ICON}
      </span>

      <span className="min-w-0 flex-1">
        <span className={`block text-base font-semibold ${style.titleColor}`}>{interest.name}</span>
        {interest.description && (
          <span className="mt-0.5 block text-sm leading-5 text-slate-600">{interest.description}</span>
        )}
      </span>

      <span
        aria-hidden="true"
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
          isActive ? `${style.activeBorder} ${style.activeBg} text-white` : "border-slate-300 bg-white"
        }`}
      >
        {isActive && <CheckIcon className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}