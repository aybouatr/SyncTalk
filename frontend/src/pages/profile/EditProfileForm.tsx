import { useState } from "react";
import type { UpdateProfileRequest, UserProfile } from "../../types/user";
import { updateProfile } from "../../services/profile";
import { CardHeader, Icon, LEVELS, TOPIC_OPTIONS, card } from "./HelpersFunction";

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

const parseTopics = (value: string | null) =>
  (value ?? "").split(",").map((t) => t.trim()).filter(Boolean);

const emptyToNull = (value: string) => (value.trim() === "" ? null : value.trim());

type Props = {
  user: UserProfile;
  onSaved: (user: UserProfile) => void;
  onCancel: () => void;
};

function EditProfileForm({ user, onSaved, onCancel }: Props) {
  const [form, setForm] = useState({
    firstName: user.firstName ?? "",
    lastName: user.lastName ?? "",
    dateOfBirth: user.dateOfBirth?.slice(0, 10) ?? "", // YYYY-MM-DD
    nationality: user.nationality ?? "",
    phoneNumber: user.phoneNumber ?? "",
    nativeLanguage: user.nativeLanguage ?? "",
    targetLanguage: user.targetLanguage ?? "",
    levelTargetLanguage: user.levelTargetLanguage ?? "",
  });
  const [topics, setTopics] = useState<string[]>(parseTopics(user.preferredTopicsToDiscuss));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Known topics + any other topic the user already has
  const topicOptions = Array.from(new Set([...TOPIC_OPTIONS, ...topics]));

  const setField =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const toggleTopic = (topic: string) =>
    setTopics((current) =>
      current.includes(topic) ? current.filter((t) => t !== topic) : [...current, topic],
    );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload: UpdateProfileRequest = {
      firstName: emptyToNull(form.firstName),
      lastName: emptyToNull(form.lastName),
      dateOfBirth: emptyToNull(form.dateOfBirth),
      nationality: emptyToNull(form.nationality),
      phoneNumber: emptyToNull(form.phoneNumber),
      nativeLanguage: emptyToNull(form.nativeLanguage),
      targetLanguage: emptyToNull(form.targetLanguage),
      levelTargetLanguage: emptyToNull(form.levelTargetLanguage),
      preferredTopicsToDiscuss: topics.length > 0 ? topics.join(", ") : null,
    };

    try {
      onSaved(await updateProfile(payload));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`${card} p-5`}>
      <CardHeader icon="pencil" title="Edit Profile" subtitle="Update your personal information." />

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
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
          <input className={inputClass} value={form.nationality} onChange={setField("nationality")} />
        </Field>
        <Field label="Phone Number">
          <input type="tel" className={inputClass} value={form.phoneNumber} onChange={setField("phoneNumber")} />
        </Field>
        <Field label="Native Language">
          <input className={inputClass} value={form.nativeLanguage} onChange={setField("nativeLanguage")} />
        </Field>
        <Field label="Target Language">
          <input className={inputClass} value={form.targetLanguage} onChange={setField("targetLanguage")} />
        </Field>
        <Field label="Level">
          <select className={inputClass} value={form.levelTargetLanguage} onChange={setField("levelTargetLanguage")}>
            <option value="">Not set</option>
            {LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold text-indigo-950">Topics to Discuss</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {topicOptions.map((topic) => {
            const selected = topics.includes(topic);
            return (
              <button
                key={topic}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleTopic(topic)}
                className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                  selected
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-indigo-100 bg-indigo-50 text-indigo-700 hover:border-indigo-300"
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </fieldset>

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
