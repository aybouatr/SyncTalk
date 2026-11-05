import { useEffect, useRef, useState } from "react";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import AlertMessage from "../components/Register/AlertMessage";
// Change this path to the file where your AlertState and AuthTokens types are
import type { AlertState, AuthTokens } from "../types/auth";
import { setTokens } from "./authStorage";

// The path starts with "/", so it works from every page of the app
const LOGIN_URL = "/api/auth/LoginWithGoogle";
const HOME_ROUTE = "/"; // where the user goes after a successful login

// Save the tokens in the SAME way your email login does.
// localStorage is only my guess, so replace this with your real code.
type GoogleLoginResult = AuthTokens & {
  isNewUser?: boolean;
  requiresAccountLink?: boolean;
  email?: string;
};

export default function GoogleLoginButton() {
  const navigate = useNavigate();
  const [notice, setNotice] = useState<AlertState>(null);
  const busy = notice?.kind === "loading";

  // Google's button needs a width in pixels (200 to 400), so we measure the card
  // and make the button as wide as the inputs below it.
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const update = () =>
      setWidth(Math.min(400, Math.max(200, Math.floor(el.clientWidth))));

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  async function handleSuccess(response: CredentialResponse) {
    if (!response.credential) {
      setNotice({ kind: "warning", text: "Google did not send a login token. Please try again." });
      return;
    }

    setNotice({ kind: "loading", text: "Signing you in..." });

    try {
      // response.credential is a signed token (JWT). Only the backend can trust it,
      // so we send it as it is and the server verifies it with Google.
      const res = await fetch(LOGIN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: response.credential }),
      });

      if (!res.ok) {
        throw new Error(
          res.status === 401 || res.status === 404
            ? "We could not log you in with this Google account. If you have no account yet, please sign up first."
            : `Server error ${res.status}`
        );
      }

      const result: GoogleLoginResult = await res.json();
      if (result.isNewUser || result.requiresAccountLink || !result.accessToken || !result.refreshToken) {
        throw new Error(
          result.requiresAccountLink
            ? "This email already has an account. Log in with your password first, then link Google."
            : "This Google account is not registered yet. Please sign up first."
        );
      }

      setTokens(result, result.email ?? "");
      setNotice({ kind: "success", text: "Welcome back!" });
      navigate(HOME_ROUTE);
    } catch (err) {
      setNotice({
        kind: "warning",
        text: err instanceof Error ? err.message : "Something went wrong. Please try again.",
      });
    }
  }

  return (
    <div ref={wrapperRef} className="space-y-2">
      <div
        className={`flex justify-center transition ${
          busy ? "pointer-events-none opacity-60" : ""
        }`}
      >
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={() =>
            setNotice({
              kind: "warning",
              text: "Google sign in was cancelled or failed. Please try again.",
            })
          }
          text="signin_with"
          theme="outline"
          size="large"
          shape="rectangular"
          logo_alignment="center"
          width={String(width)}
        />
      </div>

      <AlertMessage notice={notice} />
    </div>
  );
}