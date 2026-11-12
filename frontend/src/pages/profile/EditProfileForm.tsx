import { useState } from "react";
import type { UpdateProfileRequest } from "../../types/user"; 
import { updateProfile } from "../../services/profile";
import { CardHeader, Icon, card } from "./HelpersFunction";
import TopicsPicker from "./TopicsPicker";
import useNationalities from "../../services/country";
import useLanguages from "../../services/languages.API";
import type { userDTO } from "../../types/userDTO";

const inputClass =
  "w-full rounded-xl border border-indigo-100 px-4 py-2.5 font-normal text-slate-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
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

function LanguageSelect({ value, onChange, names, isLoading, placeholder }: LanguageSelectProps) {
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6 border-t border-indigo-100 pt-5">
      <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-indigo-400">
        {title}
      </h3>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

const parseTopics = (value: string) =>
  value.split(",").map((t) => t.trim()).filter(Boolean);

const emptyToNull = (value: string) => (value.trim() === "" ? null : value.trim());

export type Props = {
  user: userDTO;
  onSaved: () => void | Promise<void>;
  onCancel: () => void;
};

export function EditProfileForm({ user, onSaved, onCancel }: Props) {
  const [form, setForm] = useState({
    firstName: user.firstName ?? "",
    lastName: user.lastName ?? "",
    dateOfBirth: user.dateOfBirth?.slice(0, 10) ?? "",
    nationality: user.nationality ?? "",
    phoneNumber: user.phoneNumber ?? "",
    nativeLanguage: user.nativeLanguage ?? "",
    targetLanguage: user.targetLanguage ?? "",
    preferredTopicsToDiscuss: user.preferredTopicsToDiscuss ?? "",
  });

  const [topicsText, setTopicsText] = useState(user.preferredTopicsToDiscuss ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { data: nationalities = [], isLoading, isError } = useNationalities();
  const { data: languages = [], isLoading: langLoading, isError: langError } = useLanguages();
  const languageNames = languages.map((l) => l.language);

  const setField =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const cleanedTopics = Array.from(new Set(parseTopics(topicsText))).join(", ");

    const payload: UpdateProfileRequest = {
      firstName: emptyToNull(form.firstName),
      lastName: emptyToNull(form.lastName),
      dateOfBirth: emptyToNull(form.dateOfBirth),
      nationality: emptyToNull(form.nationality),
      phoneNumber: emptyToNull(form.phoneNumber),
      nativeLanguage: emptyToNull(form.nativeLanguage),
      targetLanguage: emptyToNull(form.targetLanguage),
      preferredTopicsToDiscuss: cleanedTopics || null,
    };

    try {
      await updateProfile(payload, user.id);
      await onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`${card} p-5`}>
      <CardHeader icon="pencil" title="Edit Profile" subtitle="Update your personal information." />

      <Section title="Personal">
        <Field label="First Name">
          <input className={inputClass} maxLength={50} value={form.firstName} onChange={setField("firstName")} />
        </Field>
        <Field label="Last Name">
          <input className={inputClass} maxLength={50} value={form.lastName} onChange={setField("lastName")} />
        </Field>
        <Field label="Date of Birth">
          <input
            type="date"
            className={inputClass}
            max={new Date().toISOString().slice(0, 10)}
            value={form.dateOfBirth}
            onChange={setField("dateOfBirth")}
          />

          </Field>  
              <Field label="Nationality">
            <select
            className={inputClass}
            value={form.nationality}
            onChange={setField("nationality")}
            disabled={isLoading}
          >
            <option value="">{isLoading ? "Loading..." : "Select nationality"}</option>

            {/* Keep the user's current value, even if it is not in the list */}
            {form.nationality && !nationalities.some((n) => n.label === form.nationality) && (
              <option value={form.nationality}>{form.nationality}</option>
            )}

            {nationalities.map((n) => (
              <option key={n.value} value={n.label}>
                {n.label}
              </option>
            ))}
          </select>
          {isError && (
            <span className="text-xs font-normal text-red-600">Could not load nationalities.</span>
          )}
      </Field>
      </Section>

      <Section title="Contact">
        <div className="sm:col-span-2">
          <Field label="Phone Number">
            <input type="tel" className={inputClass} value={form.phoneNumber} onChange={setField("phoneNumber")} />
          </Field>
        </div>
      </Section>
      <Section title="Languages">
        <Field label="Native Language">
          <LanguageSelect
            value={form.nativeLanguage}
            onChange={setField("nativeLanguage")}
            names={languageNames}
            isLoading={langLoading}
            placeholder="Select native language"
          />
        </Field>
        <Field label="Target Language">
          <LanguageSelect
            value={form.targetLanguage}
            onChange={setField("targetLanguage")}
            names={languageNames}
            isLoading={langLoading}
            placeholder="Select target language"
          />
        </Field>
        {langError && (
          <p className="text-xs text-red-600 sm:col-span-2">Could not load languages.</p>
        )}
      </Section>
      <Section title="Topics">
        <div className="sm:col-span-2">
          <TopicsPicker value={topicsText} onChange={setTopicsText} />
        </div>
      </Section>

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon name="pencil" className="h-4 w-4" />
          {saving ? "Saving..." : "Save changes"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-indigo-200 px-6 py-2.5 font-semibold text-indigo-700 hover:bg-indigo-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default EditProfileForm;