import { useRef, useState, type ChangeEvent } from "react";
import { useUserData } from "../services/student.Api";
import useInterests from "../services/interestsQuery";
import changePassword from "../services/ChangePassword";
import UploadImage from "../services/image-upload.service";
import { updateProfile } from "../services/profile";
import useLanguages from "../services/languages.API";
import {
  ALLOWED_TYPES,
  EMPTY_PASSWORDS,
  MAX_SIZE,
  getPasswordRules,
  type PasswordStatus,
  type Passwords,
  type Tab,
} from "../utils/profileHelpers";
import type { UpdateProfileRequest } from "../types/user";

export default function useProfile() {
  const { data: user, isLoading, isError, refetch } = useUserData();
  const { data: allInterests = [], isLoading: isInterestsLoading, isError: isInterestsError } = useInterests();
  const { data: languages, isLoading: isLoadingLanguages, isError: isErrorLanguages } = useLanguages();

  const [tab, setTab] = useState<Tab>("overview");
  const [notice, setNotice] = useState<string | null>(null);
  const [passwords, setPasswords] = useState<Passwords>(EMPTY_PASSWORDS);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwStatus, setPwStatus] = useState<PasswordStatus>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const goToTab = (next: Tab) => {
    setTab(next);
    setNotice(null);
  };

  function handleProfileSaved() {
    refetch();
    setTab("overview");
    setNotice("Profile updated.");
  }

  async function handleUpdatePassword() {
    setPwSaving(true);
    setPwStatus(null);

    try {
      await changePassword(passwords.old, passwords.new);
      setPasswords(EMPTY_PASSWORDS);
      setPwStatus({ type: "success", message: "Password updated." });
    } catch (err) {
      setPwStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Something went wrong.",
      });
    } finally {
      setPwSaving(false);
    }
  }

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !user) return;

    setUploadError(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError("Only JPEG, PNG and WebP images are allowed.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setUploadError("Image must be smaller than 5 MB.");
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);

    try {
      const response = await UploadImage(file);
      const newUrl = response.url;
      const { id, joinDate, ...editable } = user;

      const payload: UpdateProfileRequest = {
        ...editable,
        pathToProfileImage: newUrl,
      };

      await updateProfile(payload, id);
      setUploadedUrl(newUrl);
      await refetch();
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload failed. Please try again.");
    } finally {
      setPreview(null);
      URL.revokeObjectURL(localUrl);
      setUploading(false);
    }
  };

  const topics = (user?.preferredTopicsToDiscuss ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const userInterests = allInterests.filter(
    (i) => ((user?.interest ?? 0) & i.valueToExtractInterests) !== 0
  );

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "New user";

  const setPw = (key: keyof Passwords) => (value: string) =>
    setPasswords((p) => ({ ...p, [key]: value }));

  const pwRules = getPasswordRules(passwords);
  const canSubmitPassword = passwords.old !== "" && pwRules.every((r) => r.ok);

  const loading = isLoading || isInterestsLoading || isLoadingLanguages;
  const failed = isError || isInterestsError || isErrorLanguages;

  return {
    user,
    languages,
    tab,
    notice,
    passwords,
    pwSaving,
    pwStatus,
    fileInputRef,
    preview,
    uploadedUrl,
    uploading,
    uploadError,
    topics,
    userInterests,
    fullName,
    pwRules,
    canSubmitPassword,
    loading,
    failed,
    goToTab,
    handleProfileSaved,
    handleUpdatePassword,
    handleFileChange,
    setPw,
  };
}