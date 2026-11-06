// import {useState } from "react";
// import interestsQuery, { type ApiInterest } from "../../services/interestsQuery";


// // Shape of one item returned by GET /api/Interest/GetAllInterests

// type InterestStyle = {
//   titleColor: string;
//   activeBorder: string;
//   activeBg: string;
//   softBg: string;
// };

// const MAX_INTERESTS = 5; // the user can choose up to 5 interests
// // The database has no colors, so we keep the old design colors by interest name.
// // Every Tailwind class is written as a full string so it is not removed in production.
// const STYLE_BY_NAME: Record<string, InterestStyle> = {
//   "language exchange": { titleColor: "text-indigo-600", activeBorder: "border-indigo-500", activeBg: "bg-indigo-500", softBg: "bg-indigo-50" },
//   swimming: { titleColor: "text-sky-600", activeBorder: "border-sky-500", activeBg: "bg-sky-500", softBg: "bg-sky-50" },
//   football: { titleColor: "text-green-600", activeBorder: "border-green-500", activeBg: "bg-green-500", softBg: "bg-green-50" },
//   basketball: { titleColor: "text-orange-600", activeBorder: "border-orange-500", activeBg: "bg-orange-500", softBg: "bg-orange-50" },
//   tennis: { titleColor: "text-yellow-600", activeBorder: "border-yellow-500", activeBg: "bg-yellow-500", softBg: "bg-yellow-50" },
//   running: { titleColor: "text-rose-600", activeBorder: "border-rose-500", activeBg: "bg-rose-500", softBg: "bg-rose-50" },
//   cycling: { titleColor: "text-teal-600", activeBorder: "border-teal-500", activeBg: "bg-teal-500", softBg: "bg-teal-50" },
//   gym: { titleColor: "text-violet-600", activeBorder: "border-violet-500", activeBg: "bg-violet-500", softBg: "bg-violet-50" },
//   yoga: { titleColor: "text-purple-600", activeBorder: "border-purple-500", activeBg: "bg-purple-500", softBg: "bg-purple-50" },
//   padel: { titleColor: "text-lime-600", activeBorder: "border-lime-500", activeBg: "bg-lime-500", softBg: "bg-lime-50" },
//   hiking: { titleColor: "text-emerald-600", activeBorder: "border-emerald-500", activeBg: "bg-emerald-500", softBg: "bg-emerald-50" },
// };

// // Used when a new interest is added to the database and has no color here yet
// const FALLBACK_STYLE: InterestStyle = {
//   titleColor: "text-slate-600",
//   activeBorder: "border-slate-500",
//   activeBg: "bg-slate-500",
//   softBg: "bg-slate-50",
// };
// const FALLBACK_ICON = "🎯"; // used when the database icon is empty (for example Football)

// // Turns the saved total back into the list of extra numbers, for example 258 -> [2, 256]
// function splitTotal(total: number): number[] {
//   const values: number[] = [];
//   for (let bit = 0; bit < 31; bit++) {
//     const value = 1 << bit;
//     if ((total & value) !== 0) values.push(value);
//   }
//   return values;
// }

// function CheckIcon({ className = "" }: { className?: string }) {
//   return (
//     <svg
//       viewBox="0 0 20 20"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="2.5"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       aria-hidden="true"
//       className={className}
//     >
//       <path d="M4 10.5l4 4 8-9" />
//     </svg>
//   );
// }

// export default function Interests() {

//   const [interests, setInterests] = useState<ApiInterest[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [reloadKey, setReloadKey] = useState(0); // change it to fetch again

//   // The extra numbers (valueToExtractInterests) of the chosen interests, at most MAX_INTERESTS.
//   // We restore them from the saved total, so the cards are selected again when the user comes back.
//   const [selected, setSelected] = useState<number[]>(() =>
//     splitTotal(data.interest ?? 0).slice(0, MAX_INTERESTS)
//   );

//   // Fetch interests from the database
  
//   // The chosen interest objects. Saved numbers that are not in the list are ignored.
//   const selectedInterests = interests.filter((i) =>
//     selected.includes(i.valueToExtractInterests)
//   );
//   const atMax = selectedInterests.length >= MAX_INTERESTS;
//   const canContinue = selectedInterests.length >= 1;

//   // Sum of the extra numbers, for example Swimming 2 + Yoga 256 = 258
//   const interestTotal = selectedInterests.reduce(
//     (sum, i) => sum + i.valueToExtractInterests,
//     0
//   );

//   // Click a chosen card to unselect it. Click a new card to add it (until the maximum).
//   const toggleInterest = (value: number) => {
//     setSelected((prev) => {
//       if (prev.includes(value)) return prev.filter((x) => x !== value);
//       if (prev.length >= MAX_INTERESTS) return prev;
//       return [...prev, value];
//     });
//   };

//   function handleSubmit() 
//   {
//         fetch("/api/interests", {
//             method: "POST",
//             headers: {
//             "Content-Type": "application/json",
//             },
//             body: JSON.stringify({ interest: interestTotal }),
//         });
//   }
//   return (
//     <>
//       <main className="mx-auto w-full max-w-2xl px-5 pb-36 pt-28">
//         <header className="text-center">
//           <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
//             What do you like to do?
//           </h1>
//           <p className="mx-auto mt-3 max-w-md text-base text-slate-600">
//             Pick up to 5 activities you like. We will use them to find people
//             and events that fit you.
//           </p>
//         </header>

//         {loading && (
//           <p className="mt-10 text-center text-sm text-slate-500" role="status">
//             Loading interests...
//           </p>
//         )}

//         {error && (
//           <div className="mt-10 text-center" role="alert">
//             <p className="text-sm text-rose-600">{error}</p>
//             <button
//               type="button"
//               onClick={() => setReloadKey((k) => k + 1)}
//               className="mt-3 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
//             >
//               Try again
//             </button>
//           </div>
//         )}

//         {!loading && !error && (
//           <div
//             role="group"
//             aria-label="Interests"
//             className="grid grid-cols-1 gap-2 sm:grid-cols-2"
//           >
//             {interests.map((interest) => {
//               const style = STYLE_BY_NAME[interest.name.toLowerCase()] ?? FALLBACK_STYLE;
//               const isActive = selected.includes(interest.valueToExtractInterests);
//               // After 5 choices, the other cards are disabled
//               const isDisabled = !isActive && atMax;

//               return (
//                 <button
//                   key={interest.id}
//                   type="button"
//                   onClick={() => toggleInterest(interest.valueToExtractInterests)}
//                   aria-pressed={isActive}
//                   disabled={isDisabled}
//                   className={`relative flex items-center gap-4 rounded-2xl border-2 px-4 py-4 text-left transition motion-safe:active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${
//                     isActive
//                       ? `${style.activeBorder} ${style.softBg} shadow-md`
//                       : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
//                   }`}
//                 >
//                   <span
//                     className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${style.softBg}`}
//                     aria-hidden="true"
//                   >
//                     {interest.icon || FALLBACK_ICON}
//                   </span>

//                   <span className="min-w-0 flex-1">
//                     <span className={`block text-base font-semibold ${style.titleColor}`}>
//                       {interest.name}
//                     </span>
//                     <span className="mt-0.5 block text-sm leading-5 text-slate-600">
//                       {interest.description}
//                     </span>
//                   </span>

//                   <span
//                     className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
//                       isActive
//                         ? `${style.activeBorder} ${style.activeBg} text-white`
//                         : "border-slate-300 bg-white"
//                     }`}
//                   >
//                     {isActive && <CheckIcon className="h-3.5 w-3.5" />}
//                   </span>
//                 </button>
//               );
//             })}
//           </div>
//         )}
//       </main>

//       {/* Sticky bottom bar: always visible, so users never have to scroll to continue */}
//       <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/90 backdrop-blur">
//         <div className="mx-auto flex w-full max-w-2xl items-center gap-4 px-5 py-4">

//           <p className="text-sm text-slate-600" role="status" aria-live="polite">
//             <span className="font-semibold text-slate-900">{selectedInterests.length}</span> of {MAX_INTERESTS} selected
//           </p>

//           <button
//             type="button"
//             onClick={handleSubmit}
//             disabled={!canContinue}
//             className="ml-auto rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
//           >
//             Continue
//           </button>
//         </div>
//       </div>
//     </>
//   );
// }

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import useInterests from "../../services/interestsQuery";
import { useUserData } from "../../services/student.Api";
import { getAccessToken } from "../../services/authStorage";

type InterestStyle = {
  titleColor: string;
  activeBorder: string;
  activeBg: string;
  softBg: string;
};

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
  const queryClient = useQueryClient();
  const { data: user, isLoading: userLoading } = useUserData();
  const { data: interests = [], isLoading, isError, refetch } = useInterests();

  // null = the user has not changed anything yet, so we show the saved choice
  const [picked, setPicked] = useState<number[] | null>(null);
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
    setPicked((prev) => {
      const current = prev ?? selected;
      if (current.includes(value)) return current.filter((x) => x !== value);
      if (current.length >= MAX_INTERESTS) return current;
      return [...current, value];
    });
  };

  const save = useMutation({
    mutationFn: async (interest: number) => {
      const res = await fetch("api/Interest/GetAllInterests", { // check the real URL and method
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getAccessToken()}`,
        },
        body: JSON.stringify({ interest }),
      });
      if (!res.ok) throw new Error("Could not save your interests.");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["userProfile"] }),
  });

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
              onClick={() => refetch()}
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

          {save.isError && (
            <p role="alert" className="text-sm text-rose-600">{save.error.message}</p>
          )}
          {save.isSuccess && (
            <p role="status" className="text-sm text-green-600">Saved.</p>
          )}

          <button
            type="button"
            onClick={() => save.mutate(interestTotal)}
            disabled={!canSave || save.isPending}
            className="ml-auto rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            {save.isPending ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </>
  );
}