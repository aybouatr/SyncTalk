import Navbar from "../../components/Navbar/LandingPageNavbar";
import useInterestSelection from "../../hooks/UseInterestSelection";
import InterestCard from "./../../components/InterestCard";
import { MAX_INTERESTS } from "./../../utils/InterestsHelpers";

export default function Interests() {
  const {
    interests,
    loading,
    isError,
    refetch,
    selected,
    selectedInterests,
    atMax,
    canContinue,
    toggleInterest,
    handleContinue,
    handleBack,
  } = useInterestSelection();

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-2xl px-5 pb-36 pt-28">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            What do you like to do?
          </h1>
          <p className="mx-auto mt-3 max-w-md text-base text-slate-600">
            Pick up to 5 activities you like. We will use them to find people
            and events that fit you.
          </p>
        </header>

        {loading && (
          <p className="mt-10 text-center text-sm text-slate-500" role="status">
            Loading interests...
          </p>
        )}

        {isError && (
          <div className="mt-10 text-center" role="alert">
            <p className="text-sm text-rose-600">
              We could not load the interests. Please try again.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !isError && (
          <div
            role="group"
            aria-label="Interests"
            className="grid grid-cols-1 gap-1 sm:grid-cols-2"
          >
            {interests.map((interest) => {
              const isActive = selected.includes(interest.valueToExtractInterests);
              // After 5 choices, the other cards are disabled
              const isDisabled = !isActive && atMax;

              return (
                <InterestCard
                  key={interest.id}
                  interest={interest}
                  isActive={isActive}
                  isDisabled={isDisabled}
                  onToggle={toggleInterest}
                />
              );
            })}
          </div>
        )}
      </main>

      {/* Sticky bottom bar: always visible, so users never have to scroll to continue */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-2xl items-center gap-4 px-5 py-4">
          <button
            type="button"
            onClick={handleBack}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900"
          >
            Back
          </button>

          <p className="text-sm text-slate-600" role="status" aria-live="polite">
            <span className="font-semibold text-slate-900">{selectedInterests.length}</span> of {MAX_INTERESTS} selected
          </p>

          <button
            type="button"
            onClick={handleContinue}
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