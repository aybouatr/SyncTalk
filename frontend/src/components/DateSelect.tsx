import {
  fieldBase,
  fieldBorder,
  type BirthDate,
  type Option,
} from "./../utils/setYourProfileHelpers";


export type DateSelectProps = {
  name: keyof BirthDate;
  label: string;
  value: string;
  options: Option[];
  invalid: boolean;
  describedBy?: string;
  onChange: (name: keyof BirthDate, value: string) => void;
};

export default function DateSelect({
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