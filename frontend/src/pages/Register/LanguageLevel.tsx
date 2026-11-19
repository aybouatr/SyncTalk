import { useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar/LoginNavbar";
import AlertMessage from "../../components/Register/AlertMessage";
import LanguageSelect from "./../../components/LanguageSelect";
import LevelCard from "./../../components/LevelCard";
import { LEVELS } from "./../../utils/LanguageLevelHelpers";
import useLanguageLevel from "../../hooks/UseLanguageLevel";
// Change this path to where your legal file really is
import { LegalModal, type LegalPage } from "../../pages/PrivacyPolicy/PrivacyPolicy";

export default function LanguageLevel() {
  const [legalPage, setLegalPage] = useState<LegalPage | null>(null);

  const {
    languages,
    isLoading,
    isError,
    refetch,
    nativeName,
    targetName,
    nativeLanguage,
    language,
    selected,
    agreed,
    notice,
    isSubmitting,
    setNativeName,
    setTargetName,
    setSelected,
    setAgreed,
    handleComplete,
  } = useLanguageLevel();

  const openLegal = (page: LegalPage) => (e: MouseEvent) => {
    e.preventDefault();  // do not navigate to the page
    e.stopPropagation(); // do not toggle the checkbox inside the label
    setLegalPage(page);
  };

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-lg px-5 pb-12 pt-28">
        <h1 className="mb-8 text-center text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Your languages
        </h1>

        <AlertMessage notice={notice} />

        {isError && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          >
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
          {LEVELS.map((level) => (
            <LevelCard
              key={level.id}
              level={level}
              isActive={selected === level.id}
              onSelect={setSelected}
            />
          ))}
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
            <Link
              to="/terms"
              onClick={openLegal("terms")}
              className="font-semibold text-slate-900 underline"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              to="/privacy"
              onClick={openLegal("privacy")}
              className="font-semibold text-slate-900 underline"
            >
              Privacy Policy
        </Link>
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

      {/* Legal modal */}
      {legalPage && (
        <LegalModal page={legalPage} onClose={() => setLegalPage(null)} />
      )}
    </>
  );
}