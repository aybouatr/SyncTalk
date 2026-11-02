import {type  AuthTokens }  from "../types/auth";

let accessToken: string | null = null;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((l) => l());

export const subscribeAuth = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getAccessToken = () => accessToken;

export const setTokens = (t: AuthTokens) => {
  accessToken = t.accessToken;
  localStorage.setItem("refreshToken", t.refreshToken);
  notify();
};


export const clearTokens = () => {
  accessToken = null;
  localStorage.removeItem("refreshToken");
  notify();
};