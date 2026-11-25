import { useState, type ChangeEvent, type FormEvent } from "react";
import { isValidPhoneNumber } from "libphonenumber-js/min";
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

const MIN_TOPIC_LENGTH = 3;


const MIN_AGE = 14;

function validateDateOfBirth(value: string): string | null {
  if (!value) return "Date of birth is required.";

  const dob = new Date(value);
  if (isNaN(dob.getTime())) return "Invalid date of birth.";

  const today = new Date();
  if (dob > today) return "Date of birth cannot be in the future.";

  let age = today.getFullYear() - dob.getFullYear();
  const hadBirthdayThisYear =
    today.getMonth() > dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() >= dob.getDate());
  if (!hadBirthdayThisYear) age--;

  if (age < MIN_AGE) return `You must be at least ${MIN_AGE} years old.`;

  return null;
}


const FORBIDDEN_CHARS = /[<>$^@*]/;
const MAX_NAME_LENGTH = 30;

export function validateName(value: string, label: string): string | null {
  const name = value.trim();
  if (!name) return `${label} is required.`;
  if (name.length > MAX_NAME_LENGTH) {
    return `${label} must have at most ${MAX_NAME_LENGTH} characters.`;
  }
  if (FORBIDDEN_CHARS.test(name)) {
    return `${label} cannot contain < > $ ^ @ or *.`;
  }
  if (!/\p{L}/u.test(name)) {
    return `${label} must contain at least one letter.`;
  }
    return null;
}

function normalizePhone(value: string | null | undefined): string | null {
  const phone = value?.replace(/\s/g, "");
  return !phone || phone === "+" ? null : phone;
}

function validatePhone(value: string | null | undefined): string | null {
  
  const phone = normalizePhone(value);
  const isValid = !!phone && isValidPhoneNumber(phone);
  if (!isValid) return "Phone number is required.";
  if (phone.length < 8) return "Phone number is too short.";
  return isValidPhoneNumber(phone) ? null : "Please enter a valid phone number.";
}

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
    (key: keyof EditProfileFormState) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const errors = {
    firstName: validateName(form.firstName, "First name"),
    lastName: validateName(form.lastName, "Last name"),
    dateOfBirth:
      validateDateOfBirth(form.dateOfBirth),
    phoneNumber: validatePhone(form.phoneNumber),
    nationality: form.nationality ? null : "Please select a nationality.",
    targetLanguage: form.targetLanguage ? null : "Please select a target language.",
    topics:
      parseTopics(topicsText).length === 0
        ? "Please choose at least one topic."
        : parseTopics(topicsText).some((t) => t.length < MIN_TOPIC_LENGTH)
          ? `Each topic must have at least ${MIN_TOPIC_LENGTH} characters.`
          : topicsText.length > 150
            ? "Topics must be 150 characters or fewer."
            : null,
  };
  const isValid = Object.values(errors).every((msg) => msg === null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValid) 
      return;

    if (!user.id) {
      setError("User not found. Please reload the page.");
      return;
    }

    setSaving(true);
    setError(null);

    const cleanedTopics = Array.from(new Set(parseTopics(topicsText))).join(", ");

    const payload: UpdateProfileRequest = {
      firstName: emptyToNull(form.firstName.trim()),
      lastName: emptyToNull(form.lastName.trim()),
      dateOfBirth: emptyToNull(form.dateOfBirth),
      nationality: emptyToNull(form.nationality),
      phoneNumber: emptyToNull(form.phoneNumber),
      nativeLanguage: emptyToNull(form.nativeLanguage),
      targetLanguage: emptyToNull(form.targetLanguage),
      preferredTopicsToDiscuss: cleanedTopics || null,
      pathToProfileImage: user.pathToProfileImage,
      interest: user.interest,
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
    errors,
    isValid,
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