import { useTypewriter } from "../../types/useTypewriter";
import type { Feedback } from "../../types/feedback";

export default function SyncTalkFeedback({ data }: { data: Feedback }) {
  const typed = useTypewriter(data.coachMessage, 30);
  const done = typed.length === data.coachMessage.length;

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-md dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-700">
        <div className="flex gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500" />
          <span className="h-3 w-3 rounded-full bg-amber-500" />
          <span className="h-3 w-3 rounded-full bg-emerald-500" />
        </div>
        <p className="font-mono text-xs text-slate-500 dark:text-slate-400">synctalk_ai_feedback.log</p>
      </div>

      <p className="mt-4 min-h-[80px] rounded-xl border border-indigo-200 bg-indigo-100 p-3 font-mono text-xs text-indigo-600 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300">
        <b className="text-slate-900 dark:text-slate-100">AI Coach:</b> "{typed}
        {!done && <span className="animate-pulse">|</span>}
        {done && '"'}
      </p>

      <p
        className={`mt-3 rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs text-slate-600 transition-opacity duration-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 ${
          done ? "opacity-100" : "opacity-0"
        }`}
      >
        <b className="text-emerald-600">Clarity Score:</b> {data.clarityScore}% — {data.clarityNote}
      </p>
    </div>
  );
}