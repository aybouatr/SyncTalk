import type { AuthTokens, LoginCredentials } from "../types/auth";

export async function loginUser(credentials: LoginCredentials): Promise<AuthTokens> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

  // console.log("sending data is:", JSON.stringify(credentials));
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.message ?? "Could not sign you in.");
  }
  if (response.status === 200) {
    console.log("login successful, response body is:", body);
  }
  return body as AuthTokens;
}
