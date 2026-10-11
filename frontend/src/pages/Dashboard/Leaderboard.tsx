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
    <section id="leaderboard" className="bg-gray-50 px-4 py-20 dark:bg-slate-900 scroll-mt-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-amber-600">
          Top Talkers
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
          Community Leaderboard
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-slate-600 dark:text-slate-300">
          Recognizing active contributors who spark the most meaningful
          conversations this week.
        </p>
      </div>

      <ol className="mx-auto mt-12 max-w-2xl divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-950">
        {talkers.map((t) => (
          <li
            key={t.rank}
            className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-slate-50 dark:hover:bg-slate-900 sm:p-6"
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
                <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">{t.name}</p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{t.title}</p>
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