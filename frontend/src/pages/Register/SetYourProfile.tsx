// import Navbar from "../Login/Navbar";
// import StepProgress from "../../components/Register/StepProgress";

// const MONTHS = [
//   "January", "February", "March", "April", "May", "June",
//   "July", "August", "September", "October", "November", "December",
// ];

// const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

// const currentYear = new Date().getFullYear();
// const YEARS = Array.from({ length: 100 }, (_, i) => currentYear - i);

// export default function SetYourProfile()
// {
//     return (
//         <>
//         <Navbar />
//         <main className="mx-auto w-full max-w-lg px-5 pt-28 pb-12">
//             <header className="mb-8 space-y-4">
//                 <StepProgress current={2} total={3} />
//                 <h1 className=" mb-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
//                 set your profile
//                 </h1>

//                 <div className="space-y-1 text-sm leading-6 text-slate-500">
//                     <p>SyncTalk is a community built on safety and trust.</p>
//                     <p>Please enter accurate information.</p>
//                 </div>
//             </header>
//             <fieldset
//             </div>
//         </main>
//         </>
//     );
// }

import { useMemo, useState, type FormEvent } from "react";
import Select from "react-select";
import countryList from "react-select-country-list";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar/LandingPageNavbar";
import StepProgress from "../../components/Register/StepProgress";
import { useRegisterData } from "../../hooks/useRegisterData";

/* -------------------------------------------------------------------------- */
/* Constants & types                                                          */
/* -------------------------------------------------------------------------- */

const MIN_AGE = 18;
const MAX_AGE = 100;
const THIS_YEAR = new Date().getFullYear();
const LEAP_YEAR = 2000; // used when no year is chosen yet, so Feb 29 stays selectable

type Option = { value: string; label: string };
type BirthDate = { month: string; day: string; year: string };
type Errors = { birthDate?: string; nationality?: string };

const MONTHS: Option[] = Array.from({ length: 12 }, (_, i) => ({
  value: String(i + 1),
  label: new Date(LEAP_YEAR, i).toLocaleString("en-US", { month: "long" }),
}));

const YEARS: Option[] = Array.from({ length: MAX_AGE }, (_, i) => {
  const year = String(THIS_YEAR - i);
  return { value: year, label: year };
});

const EMPTY_BIRTH: BirthDate = { month: "", day: "", year: "" };

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const daysInMonth = (month: number, year: number) =>
  new Date(year, month, 0).getDate();

// "2000-02-09T00:00:00.000Z" <-> { month: "2", day: "9", year: "2000" }
function parseBirthDate(value: string): BirthDate {
  if (!value) return EMPTY_BIRTH;
  const [year, month, day] = value.slice(0, 10).split("-");
  return { year, month: String(Number(month)), day: String(Number(day)) };
}

const formatBirthDate = ({ month, day, year }: BirthDate) =>
  `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T00:00:00.000Z`;

const findCountry = (code: string) =>
  countryList().getData().find((option) => option.value === code) ?? null;

function validate(birth: BirthDate, country: Option | null): Errors {
  const errors: Errors = {};
  const { month, day, year } = birth;

  if (!month || !day || !year) {
    errors.birthDate = "Enter your full date of birth.";
  } else {
    const dob = new Date(Number(year), Number(month) - 1, Number(day));
    const today = new Date();
    const cutoff = new Date(
      today.getFullYear() - MIN_AGE,
      today.getMonth(),
      today.getDate()
    );

    if (dob > cutoff) {
      errors.birthDate = `You must be at least ${MIN_AGE} years old to use SyncTalk.`;
    }
  }

  if (!country) errors.nationality = "Choose your nationality.";

  return errors;
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const fieldBase =
  "w-full rounded-lg border bg-white px-3 py-3 text-slate-900 transition-colors " +
  "focus:outline-none focus:ring-2 focus:ring-blue-500";

const fieldBorder = (invalid: boolean) =>
  invalid
    ? "border-red-500"
    : "border-slate-300";

/* -------------------------------------------------------------------------- */
/* Components                                                                 */
/* -------------------------------------------------------------------------- */

type DateSelectProps = {
  name: keyof BirthDate;
  label: string;
  value: string;
  options: Option[];
  invalid: boolean;
  describedBy?: string;
  onChange: (name: keyof BirthDate, value: string) => void;
};

function DateSelect({
  name,
  label,
  value,
  options,
  invalid,
  describedBy,
  onChange,
}: DateSelectProps) {
  return (
    <select
      name={name}
      aria-label={label}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      value={value}
      onChange={(e) => onChange(name, e.target.value)}
      className={`${fieldBase} ${fieldBorder(invalid)} ${
        value ? "" : "text-slate-500"
      }`}
    >
      <option value="" disabled>
        {label}
      </option>
      {options.map(({ value: v, label: l }) => (
        <option key={v} value={v} className="text-slate-900">
          {l}
        </option>
      ))}
    </select>
  );
}

type CountrySelectProps = {
  value: Option | null;
  invalid: boolean;
  describedBy?: string;
  onChange: (option: Option | null) => void;
};

function CountrySelect({
  value,
  invalid,
  describedBy,
  onChange,
}: CountrySelectProps) {
  const options = useMemo<Option[]>(() => countryList().getData(), []);

  return (
    <Select<Option>
      inputId="nationality"
      options={options}
      value={value}
      onChange={onChange}
      placeholder="Choose your nationality"
      aria-invalid={invalid}
      aria-describedby={describedBy}
      unstyled
      classNames={{
        control: ({ isFocused }) =>
          `${fieldBase} ${fieldBorder(invalid)} ${
            isFocused ? "ring-2 ring-blue-500" : ""
          } flex cursor-pointer items-center`,
        valueContainer: () => "flex flex-1 items-center gap-1",
        placeholder: () => "text-slate-500",
        dropdownIndicator: () => "pl-2 text-slate-500",
        menu: () =>
          "mt-1 overflow-hidden rounded-lg border border-slate-300 bg-white shadow-lg",
        option: ({ isFocused, isSelected }) =>
          `cursor-pointer px-4 py-2 ${
            isSelected
              ? "bg-blue-600 text-white"
              : isFocused
              ? "bg-slate-100"
              : ""
          }`,
        noOptionsMessage: () => "px-4 py-3 text-slate-500",
      }}
    />
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-sm text-red-600">
      {message}
    </p>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function SetYourProfile() {
  const navigate = useNavigate();
  const { data, updateData } = useRegisterData();

  const [birth, setBirth] = useState<BirthDate>(() => parseBirthDate(data.dateOfBirth));
  const [country, setCountry] = useState<Option | null>(() => findCountry(data.nationality));
  const [submitted, setSubmitted] = useState(false);

  // Only show errors after the first submit, then keep them live.
  const errors: Errors = submitted ? validate(birth, country) : {};

  // Days depend on the chosen month/year, so "February 31" can't be picked.
  const dayOptions = useMemo<Option[]>(() => {
    const month = Number(birth.month) || 1;
    const year = Number(birth.year) || LEAP_YEAR;
    return Array.from({ length: daysInMonth(month, year) }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));
  }, [birth.month, birth.year]);

  const handleBirthChange = (name: keyof BirthDate, value: string) => {
    setBirth((prev) => {
      const next = { ...prev, [name]: value };

      // If the day no longer exists in the new month/year, clear it.
      if (next.day && next.month) {
        const max = daysInMonth(
          Number(next.month),
          Number(next.year) || LEAP_YEAR
        );
        if (Number(next.day) > max) next.day = "";
      }
      return next;
    });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);

    if (Object.keys(validate(birth, country)).length > 0) return;

    updateData({ dateOfBirth: formatBirthDate(birth), nationality: country!.value });
    navigate("/setphonenumber");
  };

  const dobInvalid = Boolean(errors.birthDate);
  const dobDescribedBy = dobInvalid ? "dob-error" : "dob-hint";

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-lg px-5 pb-12 pt-28 mt-8">
        <header className="mb-8 space-y-4">
          <StepProgress current={2} total={3} onBack={() => navigate("/completeprofile")} />
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Set your profile
          </h1>
          <div className="space-y-1 text-sm leading-6 text-slate-500">
            <p>SyncTalk is a community built on safety and trust.</p>
            <p>Please enter accurate information.</p>
          </div>
        </header>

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
              value={country}
              onChange={setCountry}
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