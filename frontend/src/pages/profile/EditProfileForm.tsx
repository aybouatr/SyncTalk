import { CardHeader, Icon, card } from "./HelpersFunction";
import TopicsPicker from "./TopicsPicker";
import { Field, Section, type Props, inputClass } from "../../utils/EditInterstinghelper";
import LanguageSelect from "../../utils/EditInterstinghelper"
import useEditProfileForm from "../../hooks/UseEditProfileForm";

export function EditProfileForm({ user, onSaved, onCancel }: Props) {
  const {
    form,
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
    handleSubmit,
    setField,
  } = useEditProfileForm(user, onSaved);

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
            disabled={nationalitiesLoading}
          >
            <option value="">
              {nationalitiesLoading ? "Loading..." : "Select nationality"}
            </option>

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
            isLoading={languagesLoading}
            placeholder="Select native language"
          />
        </Field>
        <Field label="Target Language">
          <LanguageSelect
            value={form.targetLanguage}
            onChange={setField("targetLanguage")}
            names={languageNames}
            isLoading={languagesLoading}
            placeholder="Select target language"
          />
        </Field>
        {languagesError && (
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