import { useState } from "react";
import useInterests from "../services/interestsQuery";
import { useUserData } from "../services/student.Api";
import { updateProfile } from "../services/profile";
import type { UpdateProfileRequest } from "../types/user";

export type Interest = {
  id: number | string;
  name: string;
  description?: string;
  icon?: string;
  valueToExtractInterests: number;
};

export type SaveStatus = { type: "error" | "success"; message: string } | null;

export const MAX_INTERESTS = 5;

function splitTotal(total: number): number[] {
  const values: number[] = [];
  for (let bit = 0; bit < 31; bit++) {
    const value = 1 << bit;
    if ((total & value) !== 0) values.push(value);
  }
  return values;
}

export default function useProfileInterests() {
  const { data: user, isLoading: userLoading, refetch: refetchUser } = useUserData();
  const { data: interests = [], isLoading, isError, refetch: refetchInterests } = useInterests();

  const [picked, setPicked] = useState<number[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<SaveStatus>(null);

  const selected = picked ?? splitTotal(user?.interest ?? 0).slice(0, MAX_INTERESTS);

  const selectedInterests = interests.filter((i: Interest) =>
    selected.includes(i.valueToExtractInterests)
  );
  const atMax = selectedInterests.length >= MAX_INTERESTS;
  const canSave = selectedInterests.length >= 1;
  const interestTotal = selectedInterests.reduce(
    (sum: number, i: Interest) => sum + i.valueToExtractInterests,
    0
  );

  const ready = !isLoading && !userLoading && !isError;

  const toggleInterest = (value: number) => {
    setStatus(null);
    setPicked((prev) => {
      const current = prev ?? selected;
      if (current.includes(value)) return current.filter((x) => x !== value);
      if (current.length >= MAX_INTERESTS) return current;
      return [...current, value];
    });
  };

  async function handleSave() {
    if (!user?.id || !canSave)
      return;

    setSaving(true);
    setStatus(null);

    const payload: UpdateProfileRequest = {
      firstName: user.firstName,
      lastName: user.lastName,
      dateOfBirth: user.dateOfBirth,
      nationality: user.nationality,
      phoneNumber: user.phoneNumber,
      targetLanguage: user.targetLanguage,
      preferredTopicsToDiscuss: user.preferredTopicsToDiscuss,
      pathToProfileImage: user.pathToProfileImage,
      interest: interestTotal,
    };

    try {
      await updateProfile(payload, user.id);
      setStatus({ type: "success", message: "Saved." });
      await refetchUser();
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Could not save. Try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  return {
    interests,
    isLoading,
    userLoading,
    isError,
    refetchInterests,
    selected,
    selectedInterests,
    atMax,
    canSave,
    ready,
    saving,
    status,
    toggleInterest,
    handleSave,
  };
} 