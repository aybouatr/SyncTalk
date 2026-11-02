import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { AuthTokens } from "../types/auth";
import { clearTokens, getAccessToken, getStoredSession, setTokens, subscribeAuth } from "../services/authStorage";
import { AuthContext } from "./authContext";

// The backend rotates refresh tokens, so the request must only be sent once
// (StrictMode runs effects twice in dev and the 2nd call would get a 401).
let restorePromise: Promise<void> | null = null;

function restoreSession(): Promise<void> {
  if (restorePromise) return restorePromise;

  const session = getStoredSession();
  if (!session) return (restorePromise = Promise.resolve());

  restorePromise = fetch("/api/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(session),
  })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Refresh failed"))))
    .then((t: AuthTokens) => setTokens(t, session.email))
    .catch(() => clearTokens());

  return restorePromise;
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  // authStorage is the single source of truth, so login/logout re-render consumers too
  const token = useSyncExternalStore(subscribeAuth, getAccessToken);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    let active = true;
    restoreSession().finally(() => active && setIsRestoring(false));
    return () => { active = false; };
  }, []);

  const value = useMemo(() => ({ token, isAuthenticated: token !== null }), [token]);

  // Wait for the refresh so protected routes don't redirect to login on reload
  if (isRestoring) return <div>Loading...</div>;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
