// import { useState } from "react";
// import Navbar from "../Login/Navbar";
// // import { useNavigate } from "react-router-dom";

// const LEVELS = [
//   {
//     id: "beginner",
//     title: "Beginner",
//     description: "I know basic words and simple sentences.",
//     bars: 1,
//     titleColor: "text-orange-500",
//     barColor: "bg-orange-400",
//     activeBorder: "border-orange-500",
//     activeCheck: "border-orange-500 bg-orange-500",
//   },
//   {
//     id: "intermediate",
//     title: "Intermediate",
//     description: "I can talk about daily topics, but I make mistakes.",
//     bars: 2,
//     titleColor: "text-green-500",
//     barColor: "bg-green-500",
//     activeBorder: "border-green-500",
//     activeCheck: "border-green-500 bg-green-500",
//   },
//   {
//     id: "advanced",
//     title: "Advanced",
//     description: "I speak fluently and understand most things.",
//     bars: 3,
//     titleColor: "text-blue-500",
//     barColor: "bg-blue-500",
//     activeBorder: "border-blue-500",
//     activeCheck: "border-blue-500 bg-blue-500",
//   },
// ];

// function CheckIcon({ className = "" }: { className?: string }) {
//   return (
//     <svg
//       viewBox="0 0 20 20"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="2.5"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       className={className}
//     >
//       <path d="M4 10.5l4 4 8-9" />
//     </svg>
//   );
// }

// function LevelBars({ count, color }: { count: number; color: string }) {
//   return (
//     <div className="flex h-8 shrink-0 items-end gap-1" aria-hidden="true">
//       {[1, 2, 3].map((n) => (
//         <span
//           key={n}
//           className={`w-1.5 rounded-full transition-colors ${
//             n <= count ? color : "bg-slate-200"
//           } ${n === 1 ? "h-3" : n === 2 ? "h-5" : "h-8"}`}
//         />
//       ))}
//     </div>
//   );
// }

// export default function LanguageLevel() {
//   // const navigate = useNavigate();
//   const [selected, setSelected] = useState<string | null>(null);
//   const [agreed, setAgreed] = useState(false);

//   return (
//     <>
//       <Navbar />
//       <main className="mx-auto w-full max-w-lg px-5 pb-12 pt-28">
//         <h1 className="mb-8 text-center text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
//           Select your English level
//         </h1>

//         {/* Level cards */}
//         <div className="space-y-4">
//           {LEVELS.map((level) => {
//             const isActive = selected === level.id;

//             return (
//               <button
//                 key={level.id}
//                 type="button"
//                 onClick={() => setSelected(level.id)}
//                 className={`flex w-full items-center gap-4 rounded-2xl border bg-white px-5 py-5 text-left transition hover:shadow-md active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
//                   isActive
//                     ? `${level.activeBorder} shadow-md`
//                     : "border-slate-200 hover:border-slate-300"
//                 }`}
//               >
//                 <span
//                   className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition ${
//                     isActive
//                       ? `${level.activeCheck} text-white`
//                       : "border-slate-200 text-slate-300"
//                   }`}
//                 >
//                   <CheckIcon className="h-3.5 w-3.5" />
//                 </span>

//                 <div className="flex-1">
//                   <p className={`text-base font-semibold ${level.titleColor}`}>
//                     {level.title}
//                   </p>
//                   <p className="mt-1 text-sm leading-5 text-slate-700">
//                     {level.description}
//                   </p>
//                 </div>

//                 <LevelBars count={level.bars} color={level.barColor} />
//               </button>
//             );
//           })}
//         </div>

//         {/* Help link */}
//         <div className="mt-8 text-center">
//           <button
//             type="button"
//             className="text-sm text-slate-500 underline underline-offset-2 transition hover:text-slate-800"
//           >
//             Not sure about your English level?
//           </button>
//         </div>

//         {/* Terms */}
//         <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm text-slate-600">
//           <input
//             type="checkbox"
//             checked={agreed}
//             onChange={(e) => setAgreed(e.target.checked)}
//             className="h-5 w-5 shrink-0 cursor-pointer rounded-md border-slate-300 accent-indigo-600"
//           />
//           <span>
//             I agree to the{" "}
//             <a href="#" className="font-semibold text-slate-900 underline">
//               Terms of Service
//             </a>{" "}
//             and{" "}
//             <a href="#" className="font-semibold text-slate-900 underline">
//               Privacy Policy
//             </a>
//             .
//           </span>
//         </label>

//         {/* Complete */}
//         <button
//           type="button"
//           disabled={!selected || !agreed}
//           className="mt-6 w-full rounded-xl bg-indigo-600 px-4 py-3.5 font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none disabled:hover:bg-slate-300 disabled:active:scale-100"
//         >
//           Complete
//         </button>
//       </main>
//     </>
//   );
// }

import { useState } from "react";
import Navbar from "../Login/Navbar";
// import { useNavigate } from "react-router-dom";

const LEVELS = [
  {
    id: "beginner",
    title: "Beginner",
    description: "I know basic words and simple sentences.",
    titleColor: "text-orange-500",
    activeBorder: "border-orange-500",
    activeCheck: "border-orange-500 bg-orange-500",
  },
  {
    id: "intermediate",
    title: "Intermediate",
    description: "I can talk about daily topics, but I make mistakes.",
    titleColor: "text-green-500",
    activeBorder: "border-green-500",
    activeCheck: "border-green-500 bg-green-500",
  },
  {
    id: "advanced",
    title: "Advanced",
    description: "I speak fluently and understand most things.",
    titleColor: "text-blue-500",
    activeBorder: "border-blue-500",
    activeCheck: "border-blue-500 bg-blue-500",
  },
];

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}

export default function LanguageLevel() {
  // const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-lg px-5 pb-12 pt-28 mt-8">
        <h1 className="mb-8 text-center text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Select your English level
        </h1>

        {/* Level cards */}
        <div className="space-y-4">
          {LEVELS.map((level) => {
            const isActive = selected === level.id;

            return (
              <button
                key={level.id}
                type="button"
                onClick={() => setSelected(level.id)}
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
          })}
        </div>

        {/* Help link */}
        <div className="mt-8 text-center">
          <button
            type="button"
            className="text-sm text-slate-500 underline underline-offset-2 transition hover:text-slate-800"
          >
            Not sure about your English level?
          </button>
        </div>

        {/* Terms */}
        <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="h-5 w-5 shrink-0 cursor-pointer rounded-md border-slate-300 accent-indigo-600"
          />
          <span>
            I agree to the{" "}
            <a href="#" className="font-semibold text-slate-900 underline">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="font-semibold text-slate-900 underline">
              Privacy Policy
            </a>
            .
          </span>
        </label>

        {/* Complete */}
        <button
          type="button"
          disabled={!selected || !agreed}
          className="mt-6 w-full rounded-xl bg-indigo-600 px-4 py-3.5 font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none disabled:hover:bg-slate-300 disabled:active:scale-100"
        >
          Complete
        </button>
      </main>
    </>
  );
}