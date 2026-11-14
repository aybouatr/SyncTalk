import { CheckIcon, type Level } from "../utils/LanguageLevelHelpers";

type LevelCardProps = {
  level: Level;
  isActive: boolean;
  onSelect: (id: string) => void;
};

export default function LevelCard({ level, isActive, onSelect }: LevelCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(level.id)}
      className={`flex w-full items-center gap-4 rounded-2xl border bg-white px-5 py-5 text-left transition hover:shadow-md active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
        isActive
          ? `${level.activeBorder} shadow-md`
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition ${
          isActive
            ? `${level.activeCheck} text-white`
            : "border-slate-200 text-slate-300"
        }`}
      >
        <CheckIcon className="h-3.5 w-3.5" />
      </span>

      <div className="flex-1">
        <p className={`text-base font-semibold ${level.titleColor}`}>
          {level.title}
        </p>
        <p className="mt-1 text-sm leading-5 text-slate-700">
          {level.description}
        </p>
      </div>
    </button>
  );
}