import {type  AuthTokens }  from "../types/auth";
import { connectToPresenceServer, disconnectFromPresenceServer } from "./presenceSocket";
import { fetchUser } from "./student.Api";
// import type { userDTO } from "../types/userDTO";

const listeners = new Set<() => void>();

const notify = () => listeners.forEach((l) => l());

export const subscribeAuth = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export const getAccessToken = () => localStorage.getItem("accessToken") || null;

export const getStoredSession = () => {
  const refreshToken = localStorage.getItem("refreshToken");
  const email = localStorage.getItem("authEmail");
  return refreshToken && email ? { email, refreshToken } : null;
};

export function updateTokens(newTokens: AuthTokens) {
  localStorage.setItem("accessToken", newTokens.accessToken);
  localStorage.setItem("refreshToken", newTokens.refreshToken);
}

export const setTokens = async (t: AuthTokens, email: string) => {
  localStorage.setItem("accessToken", t.accessToken);
  localStorage.setItem("refreshToken", t.refreshToken);
  localStorage.setItem("authEmail", email);
  const {id} = await fetchUser();
  await connectToPresenceServer(id);
  notify();
};

export const clearTokens = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("authEmail");
  disconnectFromPresenceServer();
  notify();
};