// import type { UserProfile } from "../types/user";

// export async function fetchUserProfile(): Promise<UserProfile> {
//   const response = await fetch("/api/users/profile");
//   if (!response.ok) throw new Error("Failed to fetch user profile");
//   return response.json();
// }

import type { UpdateProfileRequest, UserProfile } from "../types/user";

// Reads the "message" the server sends with an error, or uses a backup text.
async function readError(response: Response, fallback: string): Promise<string> {
  const data = await response.json().catch(() => null);
  return data?.message || fallback;
}

export async function fetchUserProfile(): Promise<UserProfile> {
  const response = await fetch("/api/users/profile");

  if (!response.ok) {
    throw new Error(await readError(response, "Failed to fetch user profile"));
  }

  return response.json();
}

export async function updateProfile(data: UpdateProfileRequest): Promise<UserProfile> {
  const response = await fetch("/api/users/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await readError(response, "Failed to update profile"));
  }

  return response.json(); // the full updated profile
}