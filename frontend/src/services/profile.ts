import type { UpdateProfileRequest, UserProfile } from "../types/user";

const PROFILE_URL = "/api/users/profile";

const accessToken = "mock-userprofile-token-123"; // Mock access token for testing

async function readError(response: Response, fallback: string): Promise<string> {
  const data = await response.json().catch(() => null);
  return data?.message || fallback;
}

export async function fetchUserProfile(): Promise<UserProfile> {
  const response = await fetch(PROFILE_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    throw new Error(await readError(response, "Failed to fetch user profile"));
  }
  return response.json();
}

export async function updateProfile(data: UpdateProfileRequest): Promise<UserProfile> {
  const response = await fetch(PROFILE_URL, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await readError(response, "Failed to update profile"));
  }
  return response.json();
}