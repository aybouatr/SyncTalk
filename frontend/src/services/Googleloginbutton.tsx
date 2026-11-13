import { useEffect, useRef, useState } from "react";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import AlertMessage from "../components/Register/AlertMessage";
import type { AlertState, AuthTokens } from "../types/auth";
import { setTokens } from "./authStorage";
import { checkEmail } from "../services/check-email";
import { useRegisterData } from "../hooks/useRegisterData";
// import { readGoogleProfile } from "./googleProfile";

type GoogleProfile = { email?: string; given_name?: string; family_name?: string };

const LOGIN_URL = "/api/auth/LoginWithGoogle";
const HOME_ROUTE = "/";
const NEXT_ROUTE = "/completeprofile"; // same step the Google sign-up button uses


function readGoogleProfile(idToken: string): GoogleProfile | null {
  try {
    const payload = idToken.split(".")[1];
    const binary = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as GoogleProfile;
  } catch {
    return null;
  }
}

type GoogleLoginResult = AuthTokens & {
  isNewUser?: boolean;
  requiresAccountLink?: boolean;
  email?: string;
};

export default function GoogleLoginButton() {
  const navigate = useNavigate();
  const { updateData } = useRegisterData();
  const [notice, setNotice] = useState<AlertState>(null);
  const busy = notice?.kind === "loading";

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
    const credential = response.credential;
    if (!credential) {
      setNotice({ kind: "warning", text: "Google did not send a login token. Please try again." });
      return;
    }

    setNotice({ kind: "loading", text: "Signing you in..." });

    try {
      const profile = readGoogleProfile(credential);
      if (!profile?.email) {
        throw new Error("We could not read your Google account. Please try again.");
      }
      const email = profile.email.toLowerCase();

      // Does this user already exist?
      const exists = await checkEmail(email);

      // New user: do the SAME thing as the Google sign-up button,
      // save the Google data and go to the next registration step.
      if (!exists) {
        updateData({
          email,
          password: "", // a Google user has no password
          firstName: profile.given_name ?? "",
          lastName: profile.family_name ?? "",
          authProvider: "google",
          googleIdToken: credential,
        });
        setNotice(null);
        navigate(NEXT_ROUTE);
        return;
      }

      // Existing user: normal Google login
      const res = await fetch(LOGIN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: credential }),
      });

      if (!res.ok) {
        throw new Error(
          res.status === 401 || res.status === 404
            ? "We could not log you in with this Google account."
            : `Server error ${res.status}`
        );
      }

      const result: GoogleLoginResult = await res.json();
      if (result.requiresAccountLink) {
        throw new Error("This email already has an account. Log in with your password first, then link Google.");
      }
      if (!result.accessToken || !result.refreshToken) {
        throw new Error("Login failed. Please try again.");
      }

      setTokens(result, result.email ?? email);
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
      <div className={`flex justify-center transition ${busy ? "pointer-events-none opacity-60" : ""}`}>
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