import { clearTokens, getStoredSession } from "./authStorage";
import { queryClient } from '../App'

export const logout = async () => {
  const data = getStoredSession();

  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        Email: data?.email,
        RefreshToken: data?.refreshToken,
      }),
    });
  } catch (e) {
    console.error("Logout request failed:", e);
  } finally {
    clearTokens();
    queryClient.clear();
    window.location.href = "/login";
  }
}