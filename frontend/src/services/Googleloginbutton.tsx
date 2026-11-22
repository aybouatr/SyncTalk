import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AlertMessage from "../components/Register/AlertMessage";
import type { AlertState, AuthTokens } from "../types/auth";
import { setTokens } from "./authStorage";
import { checkEmail } from "./check-email";
import { useRegisterData } from "../hooks/useRegisterData";
import {readGoogleProfile ,readGoogleCallback } from "../types/googleAuth";

const CALLBACK_ROUTE = "/auth/google/callback";
const LOGIN_URL = "/api/auth/LoginWithGoogle";


type GoogleLoginResult = AuthTokens & {
  requiresAccountLink?: boolean;
  email?: string;
};

export function GoogleRedirectCatcher() {
  const navigate = useNavigate();

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes("id_token=") || hash.includes("error=")) {
      navigate(CALLBACK_ROUTE + hash, { replace: true });
    }
  }, [navigate]);

  return null;
}

export function GoogleCallback() {
  const navigate = useNavigate();
  const { updateData } = useRegisterData();
  const [notice, setNotice] = useState<AlertState>({ kind: "loading", text: "Signing you in..." });
  const started = useRef(false); 
  useEffect(() => {
    if (started.current) return;
    started.current = true;

    (async () => {
      try {
        const credential = readGoogleCallback();
        const profile = readGoogleProfile(credential);
        if (!profile?.email) throw new Error("We could not read your Google account. Please try again.");
        const email = profile.email.toLowerCase();

        if (!(await checkEmail(email))) {
          updateData({
            email,
            password: "",
            firstName: profile.given_name ?? "",
            lastName: profile.family_name ?? "",
            authProvider: "google",
            googleIdToken: credential,
          });
          navigate("/completeprofile", { replace: true });
          return;
        }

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
        if (!result.accessToken || !result.refreshToken) throw new Error("Login failed. Please try again.");

        setTokens(result, result.email ?? email);
        navigate("/", { replace: true });
      } catch (err) {
        setNotice({
          kind: "warning",
          text: err instanceof Error ? err.message : "Something went wrong. Please try again.",
        });
      }
    })();
  }, [navigate, updateData]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6">
      <AlertMessage notice={notice} />
      {notice?.kind === "warning" && (
        <button onClick={() => navigate("/login")} className="text-xs font-bold text-indigo-600 underline">
          Back to login
        </button>
      )}
    </div>
  );
}