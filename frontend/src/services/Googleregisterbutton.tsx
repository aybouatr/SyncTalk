import { useEffect, useRef, useState } from "react";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import AlertMessage from "../components/Register/AlertMessage";
import { useRegisterData } from "../hooks/useRegisterData";
// Change this path to the file where your AlertState type is
import type { AlertState } from "../types/auth";

const NEXT_ROUTE = "/completeprofile"; // first name and last name step

type GoogleProfile = { email?: string; given_name?: string; family_name?: string };

// Reads the data inside the Google token (a JWT).
// This is ONLY to fill the form. The backend verifies the token at the last step
// and takes the email from it, so it never trusts what React sends.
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

export default function GoogleRegisterButton() {
  const navigate = useNavigate();
  const { updateData } = useRegisterData();
  const [notice, setNotice] = useState<AlertState>(null);

  // Make the button as wide as the inputs below it (Google accepts 200 to 400 px)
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

  function handleSuccess(response: CredentialResponse) {
    if (!response.credential) {
      setNotice({ kind: "warning", text: "Google did not send a login token. Please try again." });
      return;
    }

    const profile = readGoogleProfile(response.credential);
    if (!profile?.email) {
      setNotice({ kind: "warning", text: "We could not read your Google account. Please try again." });
      return;
    }

    // No request here. We keep the Google data, the user fills the other steps,
    // and registerWithGoogle() sends everything at the LAST step.
    updateData({
      email: profile.email,
      password: "", // a Google user has no password
      firstName: profile.given_name ?? "",
      lastName: profile.family_name ?? "",
      authProvider: "google",
      googleIdToken: response.credential,
    });
    navigate(NEXT_ROUTE);
  }

  return (
    <div ref={wrapperRef} className="space-y-2">
      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={() =>
            setNotice({
              kind: "warning",
              text: "Google sign up was cancelled or failed. Please try again.",
            })
          }
          text="signup_with"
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