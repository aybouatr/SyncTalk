import { useState } from "react";
import Navbar from "../../components/Navbar/LandingPageNavbar";
import { useNavigate } from "react-router-dom";
import { useRegisterData } from "../../hooks/useRegisterData";


const MIN_SELECTED = 1;
const MAX_SELECTED = 5;

type Interest = {
  id: string;
  title: string;
  description: string;
  emoji: string;
  titleColor: string;
  activeBorder: string;
  activeBg: string;
  softBg: string;
};

// Every Tailwind class is written as a full string so it is not removed in production.
const INTERESTS: Interest[] = [
  {
    id: "swimming",
    title: "Swimming",
    description: "Meet people who love the water.",
    emoji: "🏊",
    titleColor: "text-sky-600",
    activeBorder: "border-sky-500",
    activeBg: "bg-sky-500",
    softBg: "bg-sky-50",
  },
  {
    id: "football",
    title: "Football",
    description: "Find teammates for a weekend match.",
    emoji: "⚽",
    titleColor: "text-green-600",
    activeBorder: "border-green-500",
    activeBg: "bg-green-500",
    softBg: "bg-green-50",
  },
  {
    id: "basketball",
    title: "Basketball",
    description: "Join pick-up games near you.",
    emoji: "🏀",
    titleColor: "text-orange-600",
    activeBorder: "border-orange-500",
    activeBg: "bg-orange-500",
    softBg: "bg-orange-50",
  },
  {
    id: "tennis",
    title: "Tennis",
    description: "Look for partners at your level.",
    emoji: "🎾",
    titleColor: "text-yellow-600",
    activeBorder: "border-yellow-500",
    activeBg: "bg-yellow-500",
    softBg: "bg-yellow-50",
  },
  {
    id: "running",
    title: "Running",
    description: "Join a group for morning runs.",
    emoji: "🏃",
    titleColor: "text-rose-600",
    activeBorder: "border-rose-500",
    activeBg: "bg-rose-500",
    softBg: "bg-rose-50",
  },
  {
    id: "cycling",
    title: "Cycling",
    description: "Ride together on weekend routes.",
    emoji: "🚴",
    titleColor: "text-teal-600",
    activeBorder: "border-teal-500",
    activeBg: "bg-teal-500",
    softBg: "bg-teal-50",
  },
  {
    id: "gym",
    title: "Gym",
    description: "Find a workout partner.",
    emoji: "🏋️",
    titleColor: "text-violet-600",
    activeBorder: "border-violet-500",
    activeBg: "bg-violet-500",
    softBg: "bg-violet-50",
  },
  {
    id: "yoga",
    title: "Yoga",
    description: "Stretch and relax with others.",
    emoji: "🧘",
    titleColor: "text-purple-600",
    activeBorder: "border-purple-500",
    activeBg: "bg-purple-500",
    softBg: "bg-purple-50",
  },
  {
    id: "padel",
    title: "Padel",
    description: "Make up a team of four.",
    emoji: "🏓",
    titleColor: "text-lime-600",
    activeBorder: "border-lime-500",
    activeBg: "bg-lime-500",
    softBg: "bg-lime-50",
  },
  {
    id: "hiking",
    title: "Hiking",
    description: "Explore trails with a group.",
    emoji: "🥾",
    titleColor: "text-emerald-600",
    activeBorder: "border-emerald-500",
    activeBg: "bg-emerald-500",
    softBg: "bg-emerald-50",
  },
];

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
  const navigate = useNavigate();
  const { data, updateData } = useRegisterData();
  const [selected, setSelected] = useState<string[]>(data.interests);

  const count = selected.length;
  const isMax = count >= MAX_SELECTED;
  const canContinue = count >= MIN_SELECTED;

  const toggleInterest = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= MAX_SELECTED) return prev; // limit reached
      return [...prev, id];
    });
  };

  function handleContinue()
  {
    if (!canContinue) return;
    updateData({ interests: selected });
    navigate("/topics");
  }
  return (
    <>
      <Navbar />
      {/* <StepProgress current={4} total={4} /> */}
      <main className="mx-auto w-full max-w-2xl px-5 pb-36 pt-28">
        <header className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            What do you like to do?
          </h1>
          <p className="mx-auto mt-3 max-w-md text-base text-slate-600">
            Pick up to {MAX_SELECTED} activities. We will use them to find
            people and events that fit you.
          </p>
        </header>

        <div
          role="group"
          aria-label="Interests"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4"
        >
          {INTERESTS.map((interest) => {
            const isActive = selected.includes(interest.id);
            const isLocked = isMax && !isActive;

            return (
              <button
                key={interest.id}
                type="button"
                onClick={() => toggleInterest(interest.id)}
                aria-pressed={isActive}
                disabled={isLocked}
                className={`relative flex items-center gap-4 rounded-2xl border-2 px-4 py-4 text-left transition motion-safe:active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${
                  isActive
                    ? `${interest.activeBorder} ${interest.softBg} shadow-md`
                    : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md disabled:hover:border-slate-200 disabled:hover:shadow-none"
                }`}
              >
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${interest.softBg}`}
                  aria-hidden="true"
                >
                  {interest.emoji}
                </span>

                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-base font-semibold ${interest.titleColor}`}
                  >
                    {interest.title}
                  </span>
                  <span className="mt-0.5 block text-sm leading-5 text-slate-600">
                    {interest.description}
                  </span>
                </span>

                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
                    isActive
                      ? `${interest.activeBorder} ${interest.activeBg} text-white`
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {isActive && <CheckIcon className="h-3.5 w-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      </main>

      {/* Sticky bottom bar: always visible, so users never have to scroll to continue */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-2xl items-center gap-4 px-5 py-4">
          <button
            type="button"
            onClick={() => {
              // Keep the picks so they are still selected when coming back
              updateData({ interests: selected });
              navigate("/setphonenumber");
            }}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900"
          >
            Back
          </button>

          <p
            className="text-sm text-slate-600"
            role="status"
            aria-live="polite"
          >
            <span className="font-semibold text-slate-900">{count}</span> of{" "}
            {MAX_SELECTED} selected
            {isMax && (
              <span className="block text-xs text-slate-500">
                Limit reached. Unselect one to change.
              </span>
            )}
          </p>

          <button
            type="button"
            onClick={handleContinue}
            disabled={!canContinue}
            className="ml-auto rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            Continue
          </button>
        </div>
      </div>
    </>
  );
}