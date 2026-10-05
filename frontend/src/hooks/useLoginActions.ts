import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { AlertState, SocialProvider } from "../types/auth";

export function useLoginActions() {
  const [notice, setNotice] = useState<AlertState>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const authTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (authTimeoutRef.current) {
        clearTimeout(authTimeoutRef.current);
      }
    };
  }, []);

  const togglePassword = useCallback(() => {
    setShowPassword((visible) => !visible);
  }, []);

  const handleSubmit = useCallback((event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice({ kind: "loading", text: "Signing you in..." });
    setTimeout(() => {
      setNotice({ kind: "success", text: "Signed in successfully." });
    }, 800);
  }, []);

  const socialAuth = useCallback((provider: SocialProvider) => {
    setNotice({ kind: "loading", text: `Connecting to ${provider}...` });

    if (authTimeoutRef.current) {
      clearTimeout(authTimeoutRef.current);
    }

    authTimeoutRef.current = setTimeout(() => {
      setNotice({ kind: "success", text: `Authenticated successfully with ${provider}!` });
    }, 1000);
  }, []);

  const forgotPassword = useCallback(() => {
    if (!email) {
      setNotice({
        kind: "warning",
        text: "Enter your email first, then click Forgot Password.",
      });
      return;
    }

    setNotice({
      kind: "success",
      text: "Password reset instructions sent to your email.",
    });
  }, [email]);

  return {
    notice,
    showPassword,
    togglePassword,
    email,
    setEmail,
    password,
    setPassword,
    handleSubmit,
    socialAuth,
    forgotPassword,
  };
}