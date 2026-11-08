import { getAccessToken } from "./authStorage";

async function ChangePassword(oldPassword: string, newPassword: string): Promise<void> {
  // const accessToken = "mock-userprofile-token-123";
  const accessToken = getAccessToken();

  const response = await fetch("/api/auth/password", {
    method: "PATCH", // Changed to PUT
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${accessToken}`
    },
    body: JSON.stringify({ oldPassword, newPassword })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || "Failed to change password");
  }
}

export default ChangePassword;