// type StepProgressProps = {
//   current: number;
//   total: number;
// };

// export default function StepProgress({ current, total }: StepProgressProps) {
//   const percent = (current / total) * 100;

//   return (
//     <div className="mb-8 flex items-center gap-4">
//       <div
//         role="progressbar"
//         aria-label={`Step ${current} of ${total}`}
//         aria-valuemin={1}
//         aria-valuemax={total}
//         aria-valuenow={current}
//         className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"
//       >
//         <div
//           className="h-full rounded-full bg-indigo-600 transition-all duration-500 ease-out"
//           style={{ width: `${percent}%` }}
//         />
//       </div>

//       <p className="text-sm tabular-nums text-slate-500">
//         <span className="font-semibold text-slate-900">{current}</span> / {total}
//       </p>
//     </div>
//   );
// }
type StepProgressProps = {
  current: number;
  total: number;
  onBack?: () => void; // if you do not pass it, no back button is shown
};

function ArrowLeftIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 10H4M9 5l-5 5 5 5" />
    </svg>
  );
}

export default function StepProgress({
  current,
  total,
  onBack,
}: StepProgressProps) {
  const percent = (current / total) * 100;

  return (
    <div className="mb-8 flex items-center gap-4">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="flex shrink-0 items-center gap-1.5 rounded-md px-1 py-1 text-sm font-medium text-slate-700 transition hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back
        </button>
      )}

      <div
        role="progressbar"
        aria-label={`Step ${current} of ${total}`}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="shrink-0 text-sm tabular-nums text-slate-400">
        <span className="font-bold text-indigo-600">{current}</span> / {total}
      </p>
    </div>
  );
}