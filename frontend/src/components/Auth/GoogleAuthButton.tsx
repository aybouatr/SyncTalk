import { useState } from "react";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";


// Change these three values to match your app
const GOOGLE_AUTH_URL = "/api/auth/google"; // backend endpoint (this name is my suggestion)
const NEW_USER_ROUTE = "/completeprofile"; // first step after a Google sign up
const HOME_ROUTE = "/"; // where an existing user goes after login

type Props = {
  mode?: "signin" | "signup"; // only changes the button text
};

// What we expect from the backend. The session itself is set in an httpOnly cookie.
type GoogleAuthResult = { isNewUser: boolean };

export default function GoogleAuthButton({ mode = "signin" }: Props) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSuccess(response: CredentialResponse) {
    if (!response.credential) {
      setError("Google did not send a login token. Please try again.");
      return;
    }

    setBusy(true);
    setError(null);

    try {
      // response.credential is a signed token (JWT). Only the backend can trust it,
      // so we send it as it is and let the server verify it with Google.
      const res = await fetch(GOOGLE_AUTH_URL, {
        method: "POST",
        credentials: "include", // allows the server to set the session cookie
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: response.credential }),
      });

      if (!res.ok) {
        throw new Error(
          res.status === 401
            ? "Google could not confirm your account."
            : `Server error ${res.status}`
        );
      }

      const result: GoogleAuthResult = await res.json();
      navigate(result.isNewUser ? NEW_USER_ROUTE : HOME_ROUTE);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <div
        className={`flex justify-center transition ${
          busy ? "pointer-events-none opacity-60" : ""
        }`}
      >
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={() =>
            setError("Google sign in was cancelled or failed. Please try again.")
          }
          text={mode === "signup" ? "signup_with" : "signin_with"}
          theme="outline"
          size="large"
          shape="rectangular"
          width="320"
        />
      </div>

      {busy && (
        <p className="text-center text-xs text-slate-500" role="status">
          Signing you in...
        </p>
      )}
      {error && (
        <p className="text-center text-xs text-rose-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}