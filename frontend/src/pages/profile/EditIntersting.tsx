import { useState } from "react";
import useInterests from "../../services/interestsQuery";
import { useUserData } from "../../services/student.Api";
import { updateProfile } from "../../services/profile";

type InterestStyle = {
  titleColor: string;
  activeBorder: string;
  activeBg: string;
  softBg: string;
};

type SaveStatus = { type: "error" | "success"; message: string } | null;

const MAX_INTERESTS = 5;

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
const FALLBACK_ICON = "🎯";

// Turns the saved total back into the list of numbers, for example 258 -> [2, 256]
function splitTotal(total: number): number[] {
  const values: number[] = [];
  for (let bit = 0; bit < 31; bit++) {
    const value = 1 << bit;
    if ((total & value) !== 0) values.push(value);
  }
  return values;
}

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

export default function Interests() {
  const { data: user, isLoading: userLoading, refetch: refetchUser } = useUserData();
  const { data: interests = [], isLoading, isError } = useInterests();

  // null = the user has not changed anything yet, so we show the saved choice
  const [picked, setPicked] = useState<number[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<SaveStatus>(null);

  const selected = picked ?? splitTotal(user?.interest ?? 0).slice(0, MAX_INTERESTS);

  const selectedInterests = interests.filter((i) =>
    selected.includes(i.valueToExtractInterests)
  );
  const atMax = selectedInterests.length >= MAX_INTERESTS;
  const canSave = selectedInterests.length >= 1;

  // Sum of the chosen numbers, for example Swimming 2 + Yoga 256 = 258
  const interestTotal = selectedInterests.reduce(
    (sum, i) => sum + i.valueToExtractInterests,
    0
  );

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
    updateProfile({ interest: interestTotal }, user?.id)
      .then(() => {
        setStatus({ type: "success", message: "Saved." });
        refetchUser();
      })
      .catch(() => {
        setStatus({ type: "error", message: "Could not save. Try again." });
      })
      .finally(() => {
        setSaving(false);
      });
  }

  return (
    <>
      <main className="mx-auto w-full max-w-2xl px-5 pb-36 pt-28">
        <header className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            What do you like to do?
          </h1>
          <p className="mx-auto mt-3 max-w-md text-base text-slate-600">
            Pick up to 5 activities you like. We will use them to find people
            and events that fit you.
          </p>
        </header>

        {(isLoading || userLoading) && (
          <p className="mt-10 text-center text-sm text-slate-500" role="status">
            Loading interests...
          </p>
        )}

        {isError && (
          <div className="mt-10 text-center" role="alert">
            <p className="text-sm text-rose-600">
              We could not load the interests. Please try again.
            </p>
            <button
              type="button"
              onClick={() => useInterests().refetch()}
              className="mt-3 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && !userLoading && !isError && (
          <div role="group" aria-label="Interests" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {interests.map((interest) => {
              const style = STYLE_BY_NAME[interest.name.toLowerCase()] ?? FALLBACK_STYLE;
              const isActive = selected.includes(interest.valueToExtractInterests);
              const isDisabled = !isActive && atMax;

              return (
                <button
                  key={interest.id}
                  type="button"
                  onClick={() => toggleInterest(interest.valueToExtractInterests)}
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
            })}
          </div>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-2xl items-center gap-4 px-5 py-4">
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
            className="ml-auto rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </>
  );
}