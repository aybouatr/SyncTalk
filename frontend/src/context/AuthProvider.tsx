import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { AuthTokens } from "../types/auth";
import { clearTokens, getAccessToken, getStoredSession, setTokens, subscribeAuth } from "../services/authStorage";
import { AuthContext } from "./authContext";

let restorePromise: Promise<void> | null = null;

async function restoreSession(): Promise<void> {
  if (restorePromise) 
	return restorePromise;

  const session = getStoredSession();
  if (!session) 
	return (restorePromise = Promise.resolve());

  const response = await fetch("/api/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(session),
  });

  if (response.ok) {
    const t: AuthTokens = await response.json();
    setTokens(t, session.email);
  } else {
    clearTokens();
  }
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const token = useSyncExternalStore(subscribeAuth, getAccessToken);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    let active = true;
    restoreSession().finally(() => active && setIsRestoring(false));
    return () => { active = false; };
  }, []);

  const value = useMemo(() => ({ token, isAuthenticated: token !== null }), [token]);

  if (isRestoring) return <div>Loading...</div>;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
