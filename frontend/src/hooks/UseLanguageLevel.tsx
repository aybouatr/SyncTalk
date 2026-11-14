import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRegisterData } from "./useRegisterData";
import { registerUser } from "../services/registerService";
import { registerWithGoogle } from "../services/Registerwithgoogle";
import { setTokens } from "../services/authStorage";
import type { AlertState } from "../types/auth";
import useLanguages from "../services/languages.API";
import { LEVELS } from "../utils/LanguageLevelHelpers";

export default function useLanguageLevel() {
  const navigate = useNavigate();
  const { data, updateData, reset } = useRegisterData();
  const { data: languages = [], isLoading, isError, refetch } = useLanguages();

  // Keep names in state; the full objects come from the list once it is loaded
  const [nativeName, setNativeName] = useState(data.nativeLanguage);
  const [targetName, setTargetName] = useState(data.targetLanguage);
  const findLanguage = (name: string) =>
    languages.find((option) => option.language === name) ?? null;
  const nativeLanguage = findLanguage(nativeName);
  const language = findLanguage(targetName);

  const [selected, setSelected] = useState<string | null>(
    data.levelTargetLanguage || null
  );
  const [agreed, setAgreed] = useState(false);
  const [notice, setNotice] = useState<AlertState>(null);
  const isSubmitting = notice?.kind === "loading";

  async function handleComplete() {
    if (!nativeLanguage || !language || !selected || !agreed) return;

    updateData({
      nativeLanguage: nativeLanguage.language,
      targetLanguage: language.language,
      levelTargetLanguage: selected,
    });
    if (!data.email || (data.authProvider === "email" && !data.password)) {
      navigate("/register");
      return;
    }

    if (!data.interest) {
      setNotice({ kind: "warning", text: "Please choose an interest." });
      return;
    }
    const levelName =
      LEVELS.find((level) => level.id === selected)?.title ?? selected;

    setNotice({ kind: "loading", text: "Creating your account..." });
    try {
      const registrationData = {
        ...data,
        nativeLanguage: nativeLanguage.language,
        targetLanguage: language.language,
        levelTargetLanguage: levelName,
      };

      if (data.authProvider === "google") {
        const tokens = await registerWithGoogle(registrationData);
        if (tokens) {
          setTokens(tokens, data.email);
          reset();
          navigate("/login", { replace: true });
          return;
        }
      } else {
        await registerUser(registrationData);
      }

      reset();
      navigate("/login");
    } catch (error) {
      setNotice({ kind: "warning", text: (error as Error).message });
    }
  }

  return {
    languages,
    isLoading,
    isError,
    refetch,
    nativeName,
    targetName,
    nativeLanguage,
    language,
    selected,
    agreed,
    notice,
    isSubmitting,
    setNativeName,
    setTargetName,
    setSelected,
    setAgreed,
    handleComplete,
  };
}