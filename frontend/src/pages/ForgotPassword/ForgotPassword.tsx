import { Fragment, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar/LoginNavbar";
import { SendEmail, ResetPassword } from "../../services/ForgotPassword";

const MIN_PASSWORD_LENGTH = 8;
const STEPS = ["Email", "Confirm", "New Password"];

const inputClass =
  "w-full rounded-xl border border-indigo-100 bg-white py-3 pr-4 text-gray-900 " +
  "placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none " +
  "focus:ring-2 focus:ring-indigo-200 disabled:bg-gray-100";

const buttonClass =
  "flex w-full items-center justify-center gap-2 rounded-xl " +
  "bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 font-semibold text-white " +
  "shadow-md shadow-indigo-200 transition hover:brightness-110 " +
  "disabled:cursor-not-allowed disabled:opacity-60";

export default function ForgotPassword() {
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
      console.log("===============> res:", res.status);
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
    setStep(3); // the server checks the code together with the password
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
        verivecationCode: code.trim(), // backend spelling, kept in one place
        passWord: newPassword,
      });
      if (!res.ok) {
        setStep(2); // most likely a wrong or expired code
        return setError("The code is wrong or expired. Try again.");
      }
      navigate("/login", { replace: true });
    } catch {
      setError("Cannot reach the server. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  // index 0 is step 1, index 1 is step 2, index 2 is step 3
  const HEADINGS: [string, string][] = [
    ["Forgot Your Password?", "Enter your email address and we'll send you a verification code."],
    ["Check Your Email", `We sent a code to ${email}. Enter it below.`],
    ["Create New Password", "Choose a strong password you have not used before."],
  ];
  const [title, subtitle] = HEADINGS[step - 1];

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl shadow-indigo-100">
          <Stepper current={step} />

          <div className="mx-auto mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <LockIcon />
          </div>

          <h1 className="mt-5 text-center text-3xl font-bold text-slate-900">{title}</h1>
          <p className="mx-auto mt-2 max-w-sm text-center text-slate-500">{subtitle}</p>

          <div className="mt-6">
            {step === 1 && (
              <form onSubmit={handleSendCode} noValidate className="space-y-4">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                    <MailIcon />
                  </span>
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="Email address"
                    aria-label="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    className={`${inputClass} pl-12`}
                  />
                </div>
                {error && <ErrorBox message={error} />}
                <button type="submit" disabled={loading} className={buttonClass}>
                  {loading ? "Sending..." : "Send Verification Code"} <span>→</span>
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleConfirmCode} noValidate className="space-y-4">
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="Verification code"
                  aria-label="Verification code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className={`${inputClass} pl-4 text-center tracking-widest`}
                />
                {error && <ErrorBox message={error} />}
                <button type="submit" className={buttonClass}>
                  Continue <span>→</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setCode("");
                    setError("");
                  }}
                  className="block w-full text-center text-sm text-indigo-600 hover:underline"
                >
                  Change email
                </button>
              </form>
            )}

            {step === 3 && (
              <form onSubmit={handleReset} noValidate className="space-y-4">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="New password"
                  aria-label="New password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={loading}
                  className={`${inputClass} pl-4`}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Confirm password"
                  aria-label="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  className={`${inputClass} pl-4`}
                />
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  Show password
                </label>
                {error && <ErrorBox message={error} />}
                <button type="submit" disabled={loading} className={buttonClass}>
                  {loading ? "Resetting..." : "Reset Password"}
                </button>
              </form>
            )}
          </div>

          <Link
            to="/login"
            className="mt-6 flex items-center justify-center gap-2 font-medium text-indigo-600 hover:underline"
          >
            <span>←</span> Back to Login
          </Link>
        </div>
      </main>
    </div>
  );
}

function Stepper({ current }: { current: number }) {
  return (
    <div className="flex items-start">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const reached = n <= current;
        return (
          <Fragment key={label}>
            {i > 0 && (
              <div className={`mt-4 h-px flex-1 ${reached ? "bg-indigo-600" : "bg-slate-200"}`} />
            )}
            <div className="flex w-24 flex-col items-center gap-1">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white ${
                  reached ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                {n < current ? "✓" : n}
              </div>
              <span className={`text-sm ${reached ? "font-semibold text-indigo-600" : "text-slate-500"}`}>
                {label}
              </span>
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
      {message}
    </p>
  );
}

function LockIcon() {
  return (
    <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 118 0v3" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  );
}