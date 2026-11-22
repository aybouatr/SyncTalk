import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AlertMessage from "../components/Register/AlertMessage";
import type { AlertState, AuthTokens } from "../types/auth";
import { setTokens } from "./authStorage";
import { checkEmail } from "../services/check-email";
import { useRegisterData } from "../hooks/useRegisterData";

type GoogleCredentialResponse = { credential?: string };

declare const google: {
  accounts: {
    id: {
      initialize: (config: object) => void;
      renderButton: (parent: HTMLElement, options: object) => void;
    };
  };
};

let gsiInitialized = false;

type GoogleProfile = { email?: string; given_name?: string; family_name?: string };

const LOGIN_URL = "/api/auth/LoginWithGoogle";
const HOME_ROUTE = "/";
const NEXT_ROUTE = "/completeprofile";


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

  const buttonRef = useRef<HTMLDivElement>(null);
  const handlerRef = useRef<(response: GoogleCredentialResponse) => void>(() => {});

  useEffect(() => {
    handlerRef.current = handleSuccess;
  });

  useEffect(() => {
    if (!buttonRef.current) return;

    if (!gsiInitialized) {
      google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        // use_fedcm_for_button: true,
        callback: (r: GoogleCredentialResponse) => handlerRef.current(r),
      });
      gsiInitialized = true;
    }

    buttonRef.current.innerHTML = "";
    google.accounts.id.renderButton(buttonRef.current, {
      text: "signin_with",
      theme: "outline",
      size: "large",
      shape: "rectangular",
      logo_alignment: "center",
      width,
    });
  }, [width]);

  async function handleSuccess(response: GoogleCredentialResponse) {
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

      const exists = await checkEmail(email);

      if (!exists) {
        updateData({
          email,
          password: "",
          firstName: profile.given_name ?? "",
          lastName: profile.family_name ?? "",
          authProvider: "google",
          googleIdToken: credential,
        });
        setNotice(null);
        navigate(NEXT_ROUTE);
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
        <div ref={buttonRef} />
      </div>

      <AlertMessage notice={notice} />
    </div>
  );
}