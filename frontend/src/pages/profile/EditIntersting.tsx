import { useState } from "react";
import useInterests from "../../services/interestsQuery";
import { useUserData } from "../../services/student.Api";
import { updateProfile } from "../../services/profile";

/* ───────────────────────── Types & constants ───────────────────────── */

type InterestStyle = {
  titleColor: string;
  activeBorder: string;
  activeBg: string;
  softBg: string;
};

type Interest = {
  id: number | string;
  name: string;
  description?: string;
  icon?: string;
  valueToExtractInterests: number;
};

type SaveStatus = { type: "error" | "success"; message: string } | null;

const MAX_INTERESTS = 5;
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

/* ───────────────────────── Helpers ───────────────────────── */

// Turns the saved total back into the list of numbers, for example 258 -> [2, 256]
function splitTotal(total: number): number[] {
  const values: number[] = [];
  for (let bit = 0; bit < 31; bit++) {
    const value = 1 << bit;
    if ((total & value) !== 0) values.push(value);
  }
  return values;
}

/* ───────────────────────── Small components ───────────────────────── */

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

function InterestCard({ interest, isActive, isDisabled, onToggle }: InterestCardProps) {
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

/* ───────────────────────── Main component ───────────────────────── */

export default function Interests() {
  const { data: user, isLoading: userLoading, refetch: refetchUser } = useUserData();
  // FIX: take `refetch` here. Calling a hook inside onClick breaks React's rules of hooks.
  const { data: interests = [], isLoading, isError, refetch: refetchInterests } = useInterests();

  // null = the user has not changed anything yet, so we show the saved choice
  const [picked, setPicked] = useState<number[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<SaveStatus>(null);

  const selected = picked ?? splitTotal(user?.interest ?? 0).slice(0, MAX_INTERESTS);

  const selectedInterests = interests.filter((i: Interest) =>
    selected.includes(i.valueToExtractInterests)
  );
  const atMax = selectedInterests.length >= MAX_INTERESTS;
  const canSave = selectedInterests.length >= 1;

  // Sum of the chosen numbers, for example Swimming 2 + Yoga 256 = 258
  const interestTotal = selectedInterests.reduce(
    (sum: number, i: Interest) => sum + i.valueToExtractInterests,
    0
  );

  const ready = !isLoading && !userLoading && !isError;

  const toggleInterest = (value: number) => {
    setStatus(null); // hide the old "Saved." message when the user changes something
    setPicked((prev) => {
      const current = prev ?? selected;
      if (current.includes(value)) return current.filter((x) => x !== value);
      if (current.length >= MAX_INTERESTS) return current;
      return [...current, value];
    });
  };

  async function handleSave() {
    setSaving(true);
    setStatus(null);
    try {
      await updateProfile({ interest: interestTotal }, user?.id);
      setStatus({ type: "success", message: "Saved." });
      refetchUser();
    } catch {
      setStatus({ type: "error", message: "Could not save. Try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    // FIX: <section>, not <main>. The Profile page already has a <main>.
    <section aria-labelledby="interests-title">
      {/* Header */}
      <header className="mb-5">
        <h2 id="interests-title" className="text-xl font-bold text-slate-900">
          What do you like to do?
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Pick up to {MAX_INTERESTS} activities. We use them to find people and events that fit you.
        </p>
      </header>

      {/* Loading / error */}
      {(isLoading || userLoading) && (
        <p className="py-10 text-center text-sm text-slate-500" role="status">
          Loading interests...
        </p>
      )}

      {isError && (
        <div className="py-10 text-center" role="alert">
          <p className="text-sm text-rose-600">We could not load the interests. Please try again.</p>
          <button
            type="button"
            onClick={() => refetchInterests()}
            className="mt-3 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Try again
          </button>
        </div>
      )}

      {/* Grid */}
      {ready && (
        <div role="group" aria-label="Interests" className="grid grid-cols-1 gap-1 sm:grid-cols-2">
          {interests.map((interest: Interest) => {
            const isActive = selected.includes(interest.valueToExtractInterests);
            return (
              <InterestCard
                key={interest.id}
                interest={interest}
                isActive={isActive}
                isDisabled={!isActive && atMax}
                onToggle={toggleInterest}
              />
            );
          })}
        </div>
      )}

      {/* FIX: sticky inside the card, not `fixed` over the whole page.
          It stays visible while scrolling but never covers the layout. */}
      {ready && (
        <footer className="sticky bottom-0 -mx-5 mt-6 -mb-5 flex items-center gap-4 rounded-b-2xl border-t border-slate-200 bg-white/90 px-5 py-4 backdrop-blur">
          <p className="text-sm text-slate-600" role="status" aria-live="polite">
            <span className="font-semibold text-slate-900">{selectedInterests.length}</span> of {MAX_INTERESTS} selected
          </p>

          {status && (
            <p
              role={status.type === "error" ? "alert" : "status"}
              className={status.type === "error" ? "text-sm text-rose-600" : "text-sm text-green-600"}
            >
              {status.message}
            </p>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave || saving}
            className="ml-auto rounded-xl bg-indigo-600 px-6 py-2.5 font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </footer>
      )}
    </section>
  );
}