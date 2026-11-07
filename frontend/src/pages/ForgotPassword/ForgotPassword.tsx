import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import Modal from "./Modal";

const MIN_PASSWORD_LENGTH = 8;

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 " +
  "focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 " +
  "disabled:bg-gray-100 disabled:cursor-not-allowed";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email as string | undefined;

  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Direct visit or refresh: no email, so go back to step 1
  if (!email) return <Navigate to="/login" replace />;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!code.trim()) return setError("Enter the code from your email.");
    if (newPassword.length < MIN_PASSWORD_LENGTH)
      return setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);

    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          verivecationCode: code.trim(), // backend spelling, kept in one place
          passWord: newPassword,
        }),
      });

      if (!res.ok) {
        setError("The code is wrong or expired. Try again.");
        return;
      }
      navigate("/login", { replace: true });
    } catch {
      setError("Cannot reach the server. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title="Reset Password" onClose={() => navigate("/login")}>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <p className="text-sm text-gray-600">
          We sent a code to <strong className="text-gray-900">{email}</strong>.
        </p>

        <div className="space-y-1">
          <label htmlFor="code" className="text-sm font-medium text-gray-700">
            Code
          </label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={loading}
            className={inputClass}
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="password" className="text-sm font-medium text-gray-700">
            New password
          </label>
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={loading}
            className={inputClass}
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300"
          />
          Show password
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Resetting..." : "Reset password"}
        </button>
      </form>
    </Modal>
  );
}