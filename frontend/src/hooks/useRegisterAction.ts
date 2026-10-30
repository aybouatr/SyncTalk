import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useRegisterData } from "./useRegisterData";
import type { AlertState, SocialProvider } from "../types/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useRegisterActions() {
  const navigate = useNavigate();
  const { data, updateData } = useRegisterData();

  const [notice, setNotice] = useState<AlertState>(null);
  const [showPassword, setShowPassword] = useState(false);
  // Start from saved values, so going back to this step keeps what was typed
  const [username, setUsername] = useState(data.username);
  const [email, setEmail] = useState(data.email);
  const [password, setPassword] = useState(data.password);
  const [confirmPassword, setConfirmPassword] = useState(data.password);

  // One ref for every timer, so cleanup can cancel all of them
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  // Cancel the running timer when the component disappears
  useEffect(() => clearTimer, []);

  const togglePassword = useCallback(() => {
    setShowPassword((visible) => !visible);
  }, []);

  // Returns an error message, or null if everything is OK
  const validate = (): string | null => {
    if (username.trim().length < 3) return "Username must be at least 3 characters.";
    if (!EMAIL_REGEX.test(email)) return "Enter a valid email address.";
    if (password.length < 8) return "Password must be at least 8 characters.";
    if (password !== confirmPassword) return "Passwords do not match.";
    return null;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const error = validate();
    if (error) {
      setNotice({ kind: "warning", text: error });
      return;
    }

    // Only save locally; the account is created on the last step
    updateData({ username: username.trim(), email, password });
    navigate("/completeprofile");
  };

  const socialAuth = useCallback((provider: SocialProvider) => {
    setNotice({ kind: "loading", text: `Connecting to ${provider}...` });
    clearTimer();

    timeoutRef.current = setTimeout(() => {
      setNotice({ kind: "success", text: `Signed up successfully with ${provider}!` });
    }, 1000);
  }, []);

  return {
    notice,
    showPassword,
    togglePassword,
    username,
    setUsername,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    handleSubmit,
    socialAuth,
  };
}