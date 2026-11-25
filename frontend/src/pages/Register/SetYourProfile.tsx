import Navbar from "../../components/Navbar/LoginNavbar";
import StepProgress from "../../components/Register/StepProgress";
import CountrySelect from "../../components/CountrySelect";
import DateSelect from "../../components/DateSelect";
import  useSetProfile  from "../../hooks/UseSetprofile";
import { MIN_AGE, MONTHS, YEARS } from "../../utils/setYourProfileHelpers";
import { useNavigate } from "react-router-dom";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-sm text-red-600">
      {message}
    </p>
  );
}

export default function SetYourProfile() {
  const {
    birth,
    country,
    countries,
    countriesLoading,
    countriesError,
    refetchCountries,
    errors,
    dayOptions,
    handleBirthChange,
    handleSubmit,
    setCountryName,
  } = useSetProfile();
  const navigate = useNavigate();

  const dobInvalid = Boolean(errors.birthDate);
  const dobDescribedBy = dobInvalid ? "dob-error" : "dob-hint";
  
  const handleBack = () => {
    navigate("/completeprofile");
  }
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-lg px-5 pb-12 pt-28 mt-4">
        <header className="mb-8 space-y-4">
          <StepProgress current={2} total={3} onBack={handleBack} />
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Set your profile
          </h1>
          <div className="space-y-1 text-sm leading-6 text-slate-500">
            <p>SyncTalk is a community built on safety and trust.</p>
            <p>Please enter accurate information.</p>
          </div>
        </header>

        {countriesError && (
          <div role="alert" className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Could not load the nationalities.
            <button
              type="button"
              onClick={() => refetchCountries()}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 shadow-sm hover:bg-amber-100"
            >
              Try again
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <fieldset>
            <legend className="mb-2 font-medium text-slate-900">
              Date of birth
            </legend>

            <div className="flex gap-3">
              <DateSelect
                name="month"
                label="Month"
                value={birth.month}
                options={MONTHS}
                invalid={dobInvalid}
                describedBy={dobDescribedBy}
                onChange={handleBirthChange}
              />
              <DateSelect
                name="day"
                label="Day"
                value={birth.day}
                options={dayOptions}
                invalid={dobInvalid}
                describedBy={dobDescribedBy}
                onChange={handleBirthChange}
              />
              <DateSelect
                name="year"
                label="Year"
                value={birth.year}
                options={YEARS}
                invalid={dobInvalid}
                describedBy={dobDescribedBy}
                onChange={handleBirthChange}
              />
            </div>

            {dobInvalid ? (
              <FieldError id="dob-error" message={errors.birthDate} />
            ) : (
              <p id="dob-hint" className="mt-2 text-sm text-slate-500">
                You must be at least {MIN_AGE} years old to use SyncTalk.
              </p>
            )}
          </fieldset>

          <div>
            <label
              htmlFor="nationality"
              className="mb-2 block font-medium text-slate-900"
            >
              Nationality
            </label>
            <CountrySelect
              options={countries}
              isLoading={countriesLoading}
              value={country}
              onChange={(option) => setCountryName(option?.label ?? "")}
              invalid={Boolean(errors.nationality)}
              describedBy={errors.nationality ? "nationality-error" : undefined}
            />
            <FieldError id="nationality-error" message={errors.nationality} />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700">
            Continue
          </button>
        </form>
      </main>
    </>
  );
}