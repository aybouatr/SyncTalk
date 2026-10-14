type StepProgressProps = {
  current: number;
  total: number;
};

export default function StepProgress({ current, total }: StepProgressProps) {
  const percent = (current / total) * 100;

  return (
    <div className="mb-8 flex items-center gap-4">
      <div
        role="progressbar"
        aria-label={`Step ${current} of ${total}`}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
      >
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="text-sm tabular-nums text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-slate-900 dark:text-slate-100">{current}</span> / {total}
      </p>
    </div>
  );
}
