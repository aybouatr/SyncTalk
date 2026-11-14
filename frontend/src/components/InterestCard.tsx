import {
  CheckIcon,
  FALLBACK_ICON,
  getInterestStyle,
  type InterestItem,
} from "../utils/InterestsHelpers";

type InterestCardProps = {
  interest: InterestItem;
  isActive: boolean;
  isDisabled: boolean;
  onToggle: (value: number) => void;
};

export default function InterestCard({
  interest,
  isActive,
  isDisabled,
  onToggle,
}: InterestCardProps) {
  const style = getInterestStyle(interest.name);

  return (
    <button
      type="button"
      onClick={() => onToggle(interest.valueToExtractInterests)}
      aria-pressed={isActive}
      disabled={isDisabled}
      className={`relative flex items-center gap-4 rounded-2xl border-2 px-4 py-4 text-left transition motion-safe:active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${
        isActive
          ? `${style.activeBorder} ${style.softBg} shadow-md`
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
      }`}
    >
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${style.softBg}`}
        aria-hidden="true"
      >
        {interest.icon || FALLBACK_ICON}
      </span>

      <span className="min-w-0 flex-1">
        <span className={`block text-base font-semibold ${style.titleColor}`}>
          {interest.name}
        </span>
        <span className="mt-0.5 block text-sm leading-5 text-slate-600">
          {interest.description}
        </span>
      </span>

      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
          isActive
            ? `${style.activeBorder} ${style.activeBg} text-white`
            : "border-slate-300 bg-white"
        }`}
      >
        {isActive && <CheckIcon className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}