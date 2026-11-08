import type { RegisterData } from "../types/register";

// Single request that sends everything collected during the register steps
export async function registerUser(data: RegisterData): Promise<void> {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  // if (!response.ok) {
  //   const body = await response.json().catch(() => null);
  //   throw new Error(body?.message ?? "Could not create your account.");
  // }

      if (!response.ok) {
      const text = await response.text();
      console.log("register failed:", response.status, text);

      let message = "Could not create your account.";
      try {
        const body = JSON.parse(text);
        const details = body?.errors ? Object.values(body.errors).flat().join(" ") : null;
        message = body?.message ?? body?.error ?? details ?? body?.title ?? message;
      } catch {
        if (text) message = text;
      }
      throw new Error(message);
}
}
