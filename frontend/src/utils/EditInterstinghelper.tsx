import type { userDTO } from "../types/userDTO";

export const inputClass =
  "w-full rounded-xl border border-indigo-100 px-4 py-2.5 font-normal text-slate-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold text-indigo-950">
      {label}
      {children}
    </label>
  );
}

type LanguageSelectProps = {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  names: string[];
  isLoading: boolean;
  placeholder: string;
};

export default function LanguageSelect({ value, onChange, names, isLoading, placeholder }: LanguageSelectProps) {
  return (
    <select className={inputClass} value={value} onChange={onChange} disabled={isLoading}>
      <option value="">{isLoading ? "Loading..." : placeholder}</option>

      {/* Keep the saved value even if it is not in the list */}
      {value && !names.includes(value) && <option value={value}>{value}</option>}

      {names.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </select>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6 border-t border-indigo-100 pt-5">
      <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-indigo-400">
        {title}
      </h3>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export const parseTopics = (value: string) =>
  value.split(",").map((t) => t.trim()).filter(Boolean);

export const emptyToNull = (value: string) => (value.trim() === "" ? null : value.trim());

export type Props = {
  user: userDTO;
  onSaved: () => void | Promise<void>;
  onCancel: () => void;
};
