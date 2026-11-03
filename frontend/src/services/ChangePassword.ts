async function ChangePassword(oldPassword: string, newPassword: string): Promise<void> {
  const response = await fetch("/api/users/password", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ oldPassword, newPassword }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to change password");
  } 
}
export default ChangePassword;