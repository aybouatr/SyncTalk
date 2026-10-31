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
import Select from "react-select";
import Navbar from "../../components/Navbar/LandingPageNavbar";
import { useNavigate } from "react-router-dom";
import AlertMessage from "../../components/Register/AlertMessage";
import { useRegisterData } from "../../hooks/useRegisterData";
import { registerUser } from "../../services/registerService";
import type { AlertState } from "../../types/auth";
import useLanguages from "../../services/languages.API";
import type { LanguagesDTO } from "../../types/languagesDTO";

type LanguageOption = LanguagesDTO;

function LanguageSelect({
  inputId,
  options,
  isLoading,
  value,
  exclude,
  onChange,
}: {
  inputId: string;
  options: LanguageOption[];
  isLoading: boolean;
  value: LanguageOption | null;
  exclude?: string; // the language picked in the other select
  onChange: (option: LanguageOption | null) => void;
}) {
  return (
    <Select<LanguageOption>
      inputId={inputId}
      options={options}
      isLoading={isLoading}
      isDisabled={isLoading}
      loadingMessage={() => "Loading languages..."}
      getOptionValue={(option) => option.language}
      getOptionLabel={(option) => option.language}
      value={value}
      onChange={onChange}
      isOptionDisabled={(option) => option.language === exclude}
      placeholder={isLoading ? "Loading..." : "Choose a language"}
      formatOptionLabel={(option) => (
        <span className="flex items-center gap-2">
          <span aria-hidden="true">{option.flag}</span>
          {option.language}
        </span>
      )}
      unstyled
      classNames={{
        control: ({ isFocused }) =>
          `flex w-full cursor-pointer items-center rounded-xl border bg-white px-4 py-3 text-sm transition ${
            isFocused ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-slate-300 hover:border-slate-400"
          }`,
        valueContainer: () => "flex flex-1 items-center gap-1",
        placeholder: () => "text-slate-400",
        singleValue: () => "text-slate-900",
        dropdownIndicator: () => "pl-2 text-slate-500",
        menu: () => "mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white text-sm shadow-lg",
        option: ({ isFocused, isSelected, isDisabled }) =>
          `px-4 py-2.5 ${
            isDisabled
              ? "cursor-not-allowed text-slate-300"
              : isSelected
              ? "cursor-pointer bg-indigo-600 text-white"
              : isFocused
              ? "cursor-pointer bg-indigo-50 text-slate-900"
              : "cursor-pointer text-slate-700"
          }`,
        noOptionsMessage: () => "px-4 py-3 text-slate-500",
      }}
    />
  );
}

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
      className={className}>
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}

export default function LanguageLevel() {
  const navigate = useNavigate();
  const { data, updateData, reset } = useRegisterData();
  const { data: languages = [], isLoading, isError, refetch } = useLanguages();

  // Keep names in state; the full objects come from the list once it is loaded
  const [nativeName, setNativeName] = useState(data.nativeLanguage);
  const [targetName, setTargetName] = useState(data.targetLanguage);
  const findLanguage = (name: string) => languages.find((option) => option.language === name) ?? null;
  const nativeLanguage = findLanguage(nativeName);
  const language = findLanguage(targetName);
  const [selected, setSelected] = useState<string | null>(data.levelTargetLanguage || null);
  const [agreed, setAgreed] = useState(false);
  const [notice, setNotice] = useState<AlertState>(null);
  const isSubmitting = notice?.kind === "loading";

  // Last step: send everything collected in RegisterContext in one request
  async function handleComplete()
  {
    if (!nativeLanguage || !language || !selected || !agreed) return;
    const choice = {
      nativeLanguage: nativeLanguage.language,
      targetLanguage: language.language,
      levelTargetLanguage: selected,
    };
    updateData(choice);

    // Page was refreshed mid-way and the first step's data is gone
    if (!data.email || !data.password) {
      navigate("/register");
      return;
    }

    setNotice({ kind: "loading", text: "Creating your account..." });
    try {
      await registerUser({ ...data, ...choice });
      reset();
      navigate("/login");
    } catch (error) {
      setNotice({ kind: "warning", text: (error as Error).message });
    }
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-lg px-5 pb-12 pt-28 mt-8">
        <h1 className="mb-8 text-center text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Your languages
        </h1>

        <AlertMessage notice={notice} />

        {isError && (
          <div role="alert" className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Could not load the languages.
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 shadow-sm hover:bg-amber-100"
            >
              Try again
            </button>
          </div>
        )}

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="nativeLanguage" className="mb-2 block text-sm font-semibold text-slate-800">
              I speak
            </label>
            <LanguageSelect
              inputId="nativeLanguage"
              options={languages}
              isLoading={isLoading}
              value={nativeLanguage}
              exclude={targetName}
              onChange={(option) => setNativeName(option?.language ?? "")}
            />
          </div>
          <div>
            <label htmlFor="targetLanguage" className="mb-2 block text-sm font-semibold text-slate-800">
              I want to learn
            </label>
            <LanguageSelect
              inputId="targetLanguage"
              options={languages}
              isLoading={isLoading}
              value={language}
              exclude={nativeName}
              onChange={(option) => setTargetName(option?.language ?? "")}
            />
          </div>
        </div>

        <h2 className="mb-4 text-sm font-semibold text-slate-800">
          Your {language?.flag} {language?.language ?? "language"} level
        </h2>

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
            Not sure about your {language?.flag} {language?.language ?? "language"} level?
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
          onClick={handleComplete}
          disabled={!nativeLanguage || !language || !selected || !agreed || isSubmitting}
          className="mt-6 w-full rounded-xl bg-indigo-600 px-4 py-3.5 font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none disabled:hover:bg-slate-300 disabled:active:scale-100"
        >
          Complete
        </button>
      </main>
    </>
  );
}