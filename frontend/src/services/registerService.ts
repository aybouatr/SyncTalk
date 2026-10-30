import type { RegisterData } from "../types/register";

// Single request that sends everything collected during the register steps
export async function registerUser(data: RegisterData): Promise<void> {
  const response = await fetch("/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? "Could not create your account.");
  }
}
