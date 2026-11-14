export type InterestStyle = {
  titleColor: string;
  activeBorder: string;
  activeBg: string;
  softBg: string;
};

// Adjust this type to match what your useInterests hook returns.
export type InterestItem = {
  id: number | string;
  name: string;
  description: string;
  icon?: string;
  valueToExtractInterests: number;
};

export const MAX_INTERESTS = 5;
export const FALLBACK_ICON = "🎯";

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

// One place to decide which colors an interest gets.
export function getInterestStyle(name: string): InterestStyle {
  return STYLE_BY_NAME[name.toLowerCase()] ?? FALLBACK_STYLE;
}

// Turns a bitmask total (e.g. 5) into its parts (e.g. [1, 4]).
export function splitTotal(total: number): number[] {
  const values: number[] = [];
  for (let bit = 0; bit < 31; bit++) {
    const value = 1 << bit;
    if ((total & value) !== 0) values.push(value);
  }
  return values;
}

export function CheckIcon({ className = "" }: { className?: string }) {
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