const REDIRECT_PATH = "/auth/google/callback";

export type GoogleProfile = {
  email?: string;
  given_name?: string;
  family_name?: string;
  nonce?: string;
};

export function startGoogleLogin() {
  const state = crypto.randomUUID();
  const nonce = crypto.randomUUID();
  sessionStorage.setItem("g_state", state);
  sessionStorage.setItem("g_nonce", nonce);

  const params = new URLSearchParams({
    client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
    redirect_uri: `${window.location.origin}${REDIRECT_PATH}`,
    response_type: "id_token",
    scope: "openid email profile",
    prompt: "select_account",
    state,
    nonce,
  });
  window.location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
}

export function readGoogleProfile(idToken: string): GoogleProfile | null {
  try {
    const payload = idToken.split(".")[1];
    const binary = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as GoogleProfile;
  } catch {
    return null;
  }
}

export function readGoogleCallback(): string {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const expectedState = sessionStorage.getItem("g_state");
  const expectedNonce = sessionStorage.getItem("g_nonce");
  sessionStorage.removeItem("g_state");
  sessionStorage.removeItem("g_nonce");

  if (params.get("error")) throw new Error("Google sign-in was cancelled.");

  const idToken = params.get("id_token");
  const profile = idToken ? readGoogleProfile(idToken) : null;
  if (!idToken || !profile || params.get("state") !== expectedState || profile.nonce !== expectedNonce) {
    throw new Error("Invalid Google response. Please try again.");
  }
  return idToken;
}