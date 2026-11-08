import type { AuthTokens, LoginCredentials } from "../types/auth";

export async function loginUser(credentials: LoginCredentials): Promise<AuthTokens> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof body === "string"
        ? body
        : body?.message ?? body?.error ?? body?.title;
    throw new Error(message ?? "Could not sign you in.");
  }
  if (response.status === 200) {
    console.log("login successful, response body is:", body);
  }
  return body as AuthTokens;
}
