type Talker = {
  rank: number;
  name: string;
  title: string;
  talks: number;
  rating: number;
  rankStyle: string;
  avatarStyle: string;
};

const talkers: Talker[] = [
  {
    rank: 1,
    name: "Sophia Chen",
    title: "AI & Philosophy Enthusiast",
    talks: 48,
    rating: 99,
    rankStyle: "bg-amber-100 text-amber-600",
    avatarStyle: "bg-indigo-500 ring-indigo-200",
  },
  {
    rank: 2,
    name: "Marcus Brody",
    title: "Startup Founder",
    talks: 42,
    rating: 98,
    rankStyle: "bg-slate-200 text-slate-600",
    avatarStyle: "bg-cyan-500 ring-cyan-200",
  },
  {
    rank: 3,
    name: "Elena Rostova",
    title: "Cognitive Science",
    talks: 39,
    rating: 97,
    rankStyle: "bg-orange-100 text-orange-700",
    avatarStyle: "bg-emerald-500 ring-emerald-200",
  },
];

export default function Leaderboard() {
  return (
    <section id="leaderboard" className="bg-gray-50 px-4 py-20 scroll-mt-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-amber-600">
          Top Talkers
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Community Leaderboard
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-slate-600">
          Recognizing active contributors who spark the most meaningful
          conversations this week.
        </p>
      </div>

      <ol className="mx-auto mt-12 max-w-2xl divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
        {talkers.map((t) => (
          <li
            key={t.rank}
            className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-slate-50 sm:p-6"
          >
            <div className="flex min-w-0 items-center gap-4">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${t.rankStyle}`}
              >
                {t.rank}
              </span>

              <span
                aria-hidden="true"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ring-2 ${t.avatarStyle}`}
              >
                {t.name[0]}
              </span>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">{t.name}</p>
                <p className="truncate text-xs text-slate-500">{t.title}</p>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-sm font-bold text-indigo-600">{t.talks} Talks</p>
              <p className="text-[10px] font-medium text-emerald-600">{t.rating}% Rating</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

// type Talker = {
//   rank: number;
//   name: string;
//   title: string;
//   talks: number;
//   rating: number;
//   medal: string;
//   avatarStyle: string;
//   barStyle: string;
// };

// const talkers: Talker[] = [
//   {
//     rank: 1,
//     name: "Sophia Chen",
//     title: "AI & Philosophy Enthusiast",
//     talks: 48,
//     rating: 99,
//     medal: "🥇",
//     avatarStyle: "from-indigo-500 to-violet-500 ring-indigo-200",
//     barStyle: "from-amber-400 to-orange-400",
//   },
//   {
//     rank: 2,
//     name: "Marcus Brody",
//     title: "Startup Founder",
//     talks: 42,
//     rating: 98,
//     medal: "🥈",
//     avatarStyle: "from-cyan-500 to-sky-500 ring-cyan-200",
//     barStyle: "from-slate-300 to-slate-400",
//   },
//   {
//     rank: 3,
//     name: "Elena Rostova",
//     title: "Cognitive Science",
//     talks: 39,
//     rating: 97,
//     medal: "🥉",
//     avatarStyle: "from-emerald-500 to-teal-500 ring-emerald-200",
//     barStyle: "from-orange-300 to-orange-400",
//   },
// ];

// const maxTalks = Math.max(...talkers.map((t) => t.talks));

// export default function Leaderboard() {
//   return (
//     <section
//       id="leaderboard"
//       className="relative scroll-mt-20 overflow-hidden bg-gradient-to-b from-gray-50 to-indigo-50/60 px-4 py-20"
//     >
//       {/* soft background glow */}
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-amber-200/40 blur-3xl"
//       />

//       <div className="relative mx-auto max-w-3xl text-center">
//         <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-1.5 text-sm font-semibold text-amber-700">
//           🏆 Top Talkers
//         </span>
//         <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
//           Community Leaderboard
//         </h2>
//         <p className="mx-auto mt-4 max-w-xl text-base text-slate-600">
//           Recognizing active contributors who spark the most meaningful
//           conversations this week.
//         </p>
//       </div>

//       <ol className="relative mx-auto mt-12 flex max-w-2xl flex-col gap-4">
//         {talkers.map((t) => {
//           const isFirst = t.rank === 1;

//           return (
//             <li
//               key={t.rank}
//               className={`rounded-2xl border p-4 transition duration-200 sm:p-6 ${
//                 isFirst
//                   ? "border-amber-300 bg-gradient-to-r from-amber-50 via-white to-white shadow-xl shadow-amber-100 sm:scale-[1.03]"
//                   : "border-slate-200 bg-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg"
//               }`}
//             >
//               {isFirst && (
//                 <p className="mb-3 text-xs font-bold uppercase tracking-wider text-amber-600">
//                   ⭐ Top this week
//                 </p>
//               )}

//               <div className="flex items-center justify-between gap-4">
//                 <div className="flex min-w-0 items-center gap-4">
//                   <span className="text-3xl leading-none" aria-label={`Rank ${t.rank}`}>
//                     {t.medal}
//                   </span>

//                   <span
//                     aria-hidden="true"
//                     className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-base font-bold text-white ring-4 ${t.avatarStyle}`}
//                   >
//                     {t.name[0]}
//                   </span>

//                   <div className="min-w-0">
//                     <p className="truncate text-base font-bold text-slate-900">
//                       {t.name}
//                     </p>
//                     <p className="truncate text-sm text-slate-500">{t.title}</p>
//                   </div>
//                 </div>

//                 <div className="shrink-0 text-right">
//                   <p className="text-xl font-extrabold text-indigo-600">
//                     {t.talks}
//                     <span className="ml-1 text-sm font-semibold text-indigo-400">
//                       Talks
//                     </span>
//                   </p>
//                   <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
//                     {t.rating}% Rating
//                   </span>
//                 </div>
//               </div>

//               {/* progress bar: talks compared with the leader */}
//               <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
//                 <div
//                   className={`h-full rounded-full bg-gradient-to-r ${t.barStyle}`}
//                   style={{ width: `${(t.talks / maxTalks) * 100}%` }}
//                 />
//               </div>
//             </li>
//           );
//         })}
//       </ol>
//     </section>
//   );
// }