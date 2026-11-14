import InterestCard from "../../utils/ProfileInterestsHelper";

import useProfileInterests, {
  MAX_INTERESTS,
  type Interest,
} from "../../hooks/useProfileInterests";

export default function Interests() {
  const {
    interests,
    isLoading,
    userLoading,
    isError,
    refetchInterests,
    selected,
    selectedInterests,
    atMax,
    canSave,
    ready,
    saving,
    status,
    toggleInterest,
    handleSave,
  } = useProfileInterests();

  return (
    <section aria-labelledby="interests-title">
      {/* Header */}
      <header className="mb-5">
        <h2 id="interests-title" className="text-xl font-bold text-slate-900">
          What do you like to do?
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Pick up to {MAX_INTERESTS} activities. We use them to find people and events that fit you.
        </p>
      </header>

      {/* Loading / error */}
      {(isLoading || userLoading) && (
        <p className="py-10 text-center text-sm text-slate-500" role="status">
          Loading interests...
        </p>
      )}

      {isError && (
        <div className="py-10 text-center" role="alert">
          <p className="text-sm text-rose-600">We could not load the interests. Please try again.</p>
          <button
            type="button"
            onClick={() => refetchInterests()}
            className="mt-3 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Try again
          </button>
        </div>
      )}

      {/* Grid */}
      {ready && (
        <div role="group" aria-label="Interests" className="grid grid-cols-1 gap-1 sm:grid-cols-2">
          {interests.map((interest: Interest) => {
            const isActive = selected.includes(interest.valueToExtractInterests);
            return (
              <InterestCard
                key={interest.id}
                interest={interest}
                isActive={isActive}
                isDisabled={!isActive && atMax}
                onToggle={toggleInterest}
              />
            );
          })}
        </div>
      )}
      
      {ready && (
        <footer className="sticky bottom-0 -mx-5 mt-6 -mb-5 flex items-center gap-4 rounded-b-2xl border-t border-slate-200 bg-white/90 px-5 py-4 backdrop-blur">
          <p className="text-sm text-slate-600" role="status" aria-live="polite">
            <span className="font-semibold text-slate-900">{selectedInterests.length}</span> of {MAX_INTERESTS} selected
          </p>

          {status && (
            <p
              role={status.type === "error" ? "alert" : "status"}
              className={status.type === "error" ? "text-sm text-rose-600" : "text-sm text-green-600"}
            >
              {status.message}
            </p>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave || saving}
            className="ml-auto rounded-xl bg-indigo-600 px-6 py-2.5 font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </footer>
      )}
    </section>
  );
}