async function ChangePassword(oldPassword: string, newPassword: string): Promise<void> {
  const accessToken = "mock-userprofile-token-123";
  if (!accessToken) {
    console.error("Access token is missing. Please log in again.");
    throw new Error("Access token is invalid, please try again.");
  }

  const response = await fetch("/api/users/password", {
    method: "PUT", // Changed to PUT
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