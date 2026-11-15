import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { SendEmail, ResetPassword } from "../services/ForgotPassword";

const MIN_PASSWORD_LENGTH = 8; 

export default function UseForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSendCode(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim()) return setError("Enter your email address.");

    setLoading(true);
    try {
      const res = await SendEmail({ email: email.trim() });
      console.log("===============> res:", res);
      if (!res.ok) return setError("Something went wrong. Try again.");
      setStep(2);
    } catch {
      setError("Cannot reach the server. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  function handleConfirmCode(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!code.trim()) return setError("Enter the code from your email.");
    setStep(3); 
  }

  async function handleReset(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (newPassword.length < MIN_PASSWORD_LENGTH)
      return setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    if (newPassword !== confirmPassword)
      return setError("Passwords do not match.");

    setLoading(true);
    try {
      const res = await ResetPassword({
        email: email.trim(),
        verivecationCode: code.trim(),
        passWord: newPassword,
      });
      if (!res.ok) {
        setStep(2); 
        return setError("The code is wrong or expired. Try again.");
      }
      navigate("/login", { replace: true });
    } catch {
      setError("Cannot reach the server. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  function handleChangeEmail() {
    setStep(1);
    setCode("");
    setNewPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setError("");
  }

  return {
    step,
    email,
    setEmail,
    code,
    setCode,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    error,
    loading,
    handleSendCode,
    handleConfirmCode,
    handleReset,
    handleChangeEmail,
  };
}