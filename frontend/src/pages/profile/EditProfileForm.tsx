import { CardHeader, Icon, card } from "./HelpersFunction";
import TopicsPicker from "./TopicsPicker";
import LanguageSelect, { Field, Section, type Props, inputClass } from "../../utils/EditInterstinghelper";
import useEditProfileForm from "../../hooks/UseEditProfileForm";
import { PhoneNumberInput } from "../Register/SetPhoneNumber";

function FieldError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 text-xs text-red-600">
      {message}
    </p>
  );
}

export function EditProfileForm({ user, onSaved, onCancel }: Props) {
  const {
    form,
    setForm,
    topicsText,
    setTopicsText,
    saving,
    error,
    nationalities,
    nationalitiesLoading,
    nationalitiesError,
    languageNames,
    languagesLoading,
    languagesError,
    errors,
    isValid,
    handleSubmit,
    setField,
  } = useEditProfileForm(user, onSaved);

  return (
    <form onSubmit={handleSubmit} className={`${card} p-5`}>
      <CardHeader icon="pencil" title="Edit Profile" subtitle="Update your personal information." />

      <Section title="Personal">
        <Field label="First Name">
          <input className={inputClass} maxLength={30} value={form.firstName} onChange={setField("firstName")} />
          <FieldError message={errors.firstName} />
        </Field>
        <Field label="Last Name">
          <input className={inputClass} maxLength={30} value={form.lastName} onChange={setField("lastName")} />
          <FieldError message={errors.lastName} />
        </Field>
        <Field label="Date of Birth">
          <input
            type="date"
            className={inputClass}
            max={new Date().toISOString().slice(0, 10)}
            value={form.dateOfBirth}
            onChange={setField("dateOfBirth")}
          />
          <FieldError message={errors.dateOfBirth} />
        </Field>
        <Field label="Nationality">
          <select
            className={inputClass}
            value={form.nationality}
            onChange={setField("nationality")}
            disabled={nationalitiesLoading}
          >
            <option value="">{nationalitiesLoading ? "Loading..." : "Select nationality"}</option>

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
          {nationalitiesError && (
            <span className="text-xs font-normal text-red-600">Could not load nationalities.</span>
          )}
          <FieldError message={errors.nationality} />
        </Field>
      </Section>

      <Section title="Contact">
        <div className="sm:col-span-2">
          <PhoneNumberInput
            value={form.phoneNumber}
            onChange={(value) => setForm((f) => ({ ...f, phoneNumber: value ?? "" }))}
          />
          <FieldError message={errors.phoneNumber} />
        </div>
      </Section>

      <Section title="Languages">
        <div className="sm:col-span-2">
          <Field label="Target Language">
            <LanguageSelect
              value={form.targetLanguage}
              onChange={setField("targetLanguage")}
              names={languageNames}
              isLoading={languagesLoading}
              placeholder="Select target language"
            />
            <FieldError message={errors.targetLanguage} />
          </Field>
        </div>
        {languagesError && (
          <p className="text-xs text-red-600 sm:col-span-2">Could not load languages.</p>
        )}
      </Section>

      <Section title="Topics">
        <div className="sm:col-span-2">
          <TopicsPicker value={topicsText} onChange={setTopicsText} />
          <FieldError message={errors.topics} />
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
          disabled={saving || !isValid}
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