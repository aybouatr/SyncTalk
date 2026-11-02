import {type  AuthTokens }  from "../types/auth";

let accessToken: string | null = null;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((l) => l());

export const subscribeAuth = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export const getAccessToken = () => accessToken;

// The refresh endpoint needs the email together with the refresh token
export const getStoredSession = () => {
  const refreshToken = localStorage.getItem("refreshToken");
  const email = localStorage.getItem("authEmail");
  return refreshToken && email ? { email, refreshToken } : null;
};

export const setTokens = (t: AuthTokens, email: string) => {
  accessToken = t.accessToken;
  localStorage.setItem("refreshToken", t.refreshToken);
  localStorage.setItem("authEmail", email);
  notify();
};


export const clearTokens = () => {
  accessToken = null;
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("authEmail");
  notify();
};
