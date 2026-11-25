import { useState } from "react";
import Navbar from "../../components/Navbar/LoginNavbar";
import { useNavigate } from "react-router-dom";
import { useRegisterData } from "../../hooks/useRegisterData";

const MAX_LENGTH = 150;

const SUGGESTIONS = [
  { title: "Travel", emoji: "✈️" },
  { title: "Technology", emoji: "💻" },
  { title: "Movies & TV", emoji: "🎬" },
  { title: "Music", emoji: "🎵" },
  { title: "Food & Cooking", emoji: "🍳" },
  { title: "Sports", emoji: "⚽" },
  { title: "Books", emoji: "📚" },
  { title: "Business & Career", emoji: "💼" },
  { title: "Culture & History", emoji: "🏛️" },
  { title: "Science", emoji: "🔬" },
  { title: "Gaming", emoji: "🎮" },
  { title: "Health & Fitness", emoji: "🧘" },
];

function validateTopics(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return "Please enter at least one topic.";
  if (trimmed.length < 3) return "Please enter at least 3 characters.";
  if (trimmed.length > MAX_LENGTH) return `Please enter no more than ${MAX_LENGTH} characters.`;
  return null;
}

export default function Topics() {
  const navigate = useNavigate();
  const { data, updateData } = useRegisterData();
  const [text, setText] = useState(data.preferredTopicsToDiscuss);
  const error = validateTopics(text);

  const remaining = MAX_LENGTH - text.length;
  const canContinue = validateTopics(text) === null && text.trim().length > 2;

  const isUsed = (title: string) => text.toLowerCase().includes(title.toLowerCase());

  const addSuggestion = (title: string) => {
    if (isUsed(title)) return;
    const next = text.trim() ? `${text.trim().replace(/[,.]$/, "")}, ${title}` : title;
    if (next.length <= MAX_LENGTH) setText(next);
  };

  function goTo(path: string)
  {
    updateData({ preferredTopicsToDiscuss: text.trim() });
    navigate(path);
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-lg px-5 pb-36 pt-28">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            What do you like to talk about?
          </h1>
          <p className="mx-auto mt-3 max-w-md text-base text-slate-600">
            This is shown on your profile, so partners know what to talk about on your video calls.
          </p>
        </header>

        <label htmlFor="topics" className="mb-2 block text-sm font-semibold text-slate-800">
          Your topics
        </label>
        <textarea
          id="topics"
          rows={4}
          maxLength={MAX_LENGTH}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. I love talking about travel, startups and Moroccan food 🍲"
          aria-describedby="topics-count"
          className="w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        />
        {error && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {error}
            </p>
          )}
        <p
          id="topics-count"
          aria-live="polite"
          className={`mt-1 text-right text-xs tabular-nums ${remaining <= 10 ? "text-amber-600" : "text-slate-400"}`}
        >
          {text.length} / {MAX_LENGTH}
        </p>

        <p className="mb-3 mt-4 text-sm font-semibold text-slate-800">Need ideas? Tap to add</p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((topic) => {
            const used = isUsed(topic.title);
            return (
              <button
                key={topic.title}
                type="button"
                onClick={() => addSuggestion(topic.title)}
                disabled={used}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 ${
                  used
                    ? "cursor-default border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:shadow-sm"
                }`}
              >
                <span aria-hidden="true">{topic.emoji}</span>
                {topic.title}
              </button>
            );
          })}
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-lg items-center gap-4 px-5 py-4">
          <button
            type="button"
            onClick={() => goTo("/interesting")}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900"
          >
            Back
          </button>

          <button
            type="button"
            onClick={() => goTo("/languagelevel")}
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
