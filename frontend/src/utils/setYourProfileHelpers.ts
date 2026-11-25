export const MIN_AGE = 14;
const MAX_AGE = 60;
const THIS_YEAR = new Date().getFullYear();
export const LEAP_YEAR = 2000;

export type Option = { value: string; label: string };
export type BirthDate = { month: string; day: string; year: string };
export type Errors = { birthDate?: string; nationality?: string };

export const MONTHS: Option[] = Array.from({ length: 12 }, (_, i) => ({
  value: String(i + 1),
  label: new Date(LEAP_YEAR, i).toLocaleString("en-US", { month: "long" }),
}));

export const YEARS: Option[] = Array.from({ length: MAX_AGE }, (_, i) => {
  const year = String(THIS_YEAR - i);
  return { value: year, label: year };
});

const EMPTY_BIRTH: BirthDate = { month: "", day: "", year: "" };

export const daysInMonth = (month: number, year: number) =>
  new Date(year, month, 0).getDate();

// "2000-02-09T00:00:00.000Z" <-> { month: "2", day: "9", year: "2000" }
export function parseBirthDate(value: string): BirthDate {
  if (!value) return EMPTY_BIRTH;
  const [year, month, day] = value.slice(0, 10).split("-");
  return { year, month: String(Number(month)), day: String(Number(day)) };
}

export const formatBirthDate = ({ month, day, year }: BirthDate) =>
  `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T00:00:00.000Z`;

export function validate(birth: BirthDate, country: Option | null): Errors {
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

// Shared input styles (used by DateSelect and CountrySelect)
export const fieldBase =
  "w-full rounded-lg border bg-white px-3 py-3 text-slate-900 transition-colors " +
  "focus:outline-none focus:ring-2 focus:ring-blue-500";

export const fieldBorder = (invalid: boolean) =>
  invalid
    ? "border-red-500"
    : "border-slate-300";