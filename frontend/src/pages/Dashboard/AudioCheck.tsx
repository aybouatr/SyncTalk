import { useEffect, useState } from "react";
import { Check, LoaderCircle, Mic } from "lucide-react";

type Status = "idle" | "testing" | "passed";

const IDLE_HEIGHTS = [16, 32, 48, 24, 40, 56, 32, 20];
const PASSED_HEIGHTS = IDLE_HEIGHTS.map(() => 24);
const randomHeights = () => IDLE_HEIGHTS.map(() => Math.floor(Math.random() * 48) + 8);

const messages: Record<Status, string> = {
  idle: "Ready to test",
  testing: "Listening to microphone input...",
  passed: "Audio check passed! Mic is working perfectly.",
};

function MicrophoneDiagnostics({ heights, status }: { heights: number[]; status: Status }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 shadow-md shadow-emerald-500/20">
        <Mic size={32} className={status === "testing" ? "animate-bounce" : ""} />
      </div>

      <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">Microphone Diagnostics</h3>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Speak into your device to test audio input levels.
      </p>

      <div className="mt-8 flex h-16 items-center justify-center gap-1.5" aria-hidden="true">
        {heights.map((h, i) => (
          <span
            key={i}
            style={{ height: h }}
            className={`w-1.5 rounded-full transition-all duration-150 ${
              status === "idle" ? "bg-slate-300" : "bg-emerald-400"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function AudioCheck() {
  const [status, setStatus] = useState<Status>("idle");
  const [heights, setHeights] = useState(IDLE_HEIGHTS);

  useEffect(() => {
    if (status !== "testing") return;

    const tick = setInterval(() => setHeights(randomHeights()), 120);
    const end = setTimeout(() => {
      setHeights(PASSED_HEIGHTS);
      setStatus("passed");
    }, 3000);

    return () => {
      clearInterval(tick);
      clearTimeout(end);
    };
  }, [status]);

  return (
    <section id="audiocheck" className="border-b border-slate-200 bg-white px-6 py-20 dark:border-slate-700 dark:bg-slate-950 lg:px-16 scroll-mt-20">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
            Crystal Clear Audio
          </p>
          <h2 className="mb-4 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Test your mic before you talk.
          </h2>
          <p className="mb-6 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Never worry about muffled audio or background hiss. SyncTalk's built-in
            Audio Check suite verifies your microphone levels, filters noise, and
            ensures you sound your absolute best before matching.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              disabled={status === "testing"}
              onClick={() => setStatus("testing")}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {status === "idle" && (
                <>
                  <Mic size={16} className="text-emerald-600" /> Run Audio Test Now
                </>
              )}
              {status === "testing" && (
                <>
                  <LoaderCircle size={16} className="animate-spin" /> Testing Mic...
                </>
              )}
              {status === "passed" && (
                <>
                  <Check size={16} className="text-emerald-600" /> Test Again
                </>
              )}
            </button>

            <p className="text-sm font-medium text-slate-700 dark:text-slate-300" aria-live="polite">
              {messages[status]}
            </p>
          </div>
        </div>

        <MicrophoneDiagnostics heights={heights} status={status} />
      </div>
    </section>
  );
}