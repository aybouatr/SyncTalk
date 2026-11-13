import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useRegisterData } from "./useRegisterData";
import type { AlertState } from "../types/auth";
import { checkEmail } from "../services/check-email";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useRegisterActions() {
  const navigate = useNavigate();
  const { data, updateData } = useRegisterData();

  const [notice, setNotice] = useState<AlertState>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState(data.email);
  const [password, setPassword] = useState(data.password);
  const [confirmPassword, setConfirmPassword] = useState(data.password);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const togglePassword = useCallback(() => {
    setShowPassword((visible) => !visible);
  }, []);

  // Returns an error message, or null if everything is OK
  const validate = (): string | null => {
    if (!EMAIL_REGEX.test(email)) return "Enter a valid email address.";
    if (password.length < 8) return "Password must be at least 8 characters.";
    if (password !== confirmPassword) return "Passwords do not match.";
    return null;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const exists = await checkEmail(email.trim().toLowerCase());
    if (exists) {
      setNotice({ kind: "warning", text: "Email is already in use." });
      return;
    }
    const error = validate();
    if (error) {
      setNotice({ kind: "warning", text: error });
      return;
    }
    updateData({ email, password });
    navigate("/completeprofile");
  };


  return {
    notice,
    showPassword,
    togglePassword,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    handleSubmit,
    // socialAuth,
  }
}