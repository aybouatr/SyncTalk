const IDEAS = [
  { label: "Travel", emoji: "✈️" },
  { label: "Technology", emoji: "💻" },
  { label: "Movies & TV", emoji: "🎬" },
  { label: "Music", emoji: "🎵" },
  { label: "Food & Cooking", emoji: "🍳" },
  { label: "Sports", emoji: "⚽" },
  { label: "Books", emoji: "📚" },
  { label: "Business & Career", emoji: "💼" },
  { label: "Culture & History", emoji: "🏛️" },
  { label: "Science", emoji: "🔬" },
  { label: "Gaming", emoji: "🎮" },
  { label: "Health & Fitness", emoji: "🧘" },
];

const MAX = 150;

const parse = (text: string) =>
  text.split(",").map((t) => t.trim()).filter(Boolean);

type Props = { value: string; onChange: (value: string) => void };

export default function TopicsPicker({ value, onChange }: Props) {
  const selected = parse(value).map((t) => t.toLowerCase());

  function toggle(label: string) {
    const current = parse(value);
    const exists = selected.includes(label.toLowerCase());
    const next = exists
      ? current.filter((t) => t.toLowerCase() !== label.toLowerCase())
      : [...current, label];
    const text = next.join(", ");
    if (text.length <= MAX) onChange(text);
  }

  return (
    <div className="space-y-3">
      <label htmlFor="topics" className="text-sm font-bold text-slate-900">
        Your topics
      </label>
      <textarea
        id="topics"
        value={value}
        maxLength={MAX}
        rows={4}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
      />
      <p className="text-right text-xs text-slate-400">
        {value.length} / {MAX}
      </p>

      <p className="text-sm font-bold text-slate-900">Need ideas? Tap to add</p>
      <div className="flex flex-wrap gap-2">
        {IDEAS.map(({ label, emoji }) => {
          const active = selected.includes(label.toLowerCase());
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(label)}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-indigo-400 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
              }`}
            >
              <span aria-hidden>{emoji}</span>
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}