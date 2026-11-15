import { useState, type ChangeEvent, type FormEvent } from "react";
import { updateProfile } from "../services/profile";
import useNationalities from "../services/country";
import useLanguages from "../services/languages.API";
import { parseTopics, emptyToNull } from "../utils/EditInterstinghelper";
import type { UpdateProfileRequest } from "../types/user";
import type { userDTO } from "../types/userDTO";

type EditProfileFormState = {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  phoneNumber: string;
  nativeLanguage: string;
  targetLanguage: string;
  preferredTopicsToDiscuss: string;
};

export default function useEditProfileForm(
  user: userDTO,
  onSaved: () => void | Promise<void>
) {
  const [form, setForm] = useState<EditProfileFormState>({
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

  const {
    data: nationalities = [],
    isLoading: nationalitiesLoading,
    isError: nationalitiesError,
  } = useNationalities();
  const {
    data: languages = [],
    isLoading: languagesLoading,
    isError: languagesError,
  } = useLanguages();
  const languageNames = languages.map((l) => l.language);

  const setField =
    (key: keyof typeof form) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e: FormEvent) {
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

  return {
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
    handleSubmit,
    setField,
  };
}