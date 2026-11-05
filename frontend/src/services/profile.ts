import type { UpdateProfileRequest, UserProfile } from "../types/user";
import { getAccessToken } from "./authStorage";
const PROFILE_URL = "/api/Student/me";

// const accessToken = "mock-userprofile-token-123"; // Mock access token for testing
const accessToken = getAccessToken();

async function readError(response: Response, fallback: string): Promise<string> {
  const data = await response.json().catch(() => null);
  return data?.message || fallback;
}

export async function fetchUserProfile(): Promise<UserProfile> {
  const res = await fetch('/api/Student/me', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${getAccessToken()}`,
    },
  });

  if (!res.ok) {
    throw new Error('Network response was not ok');
  }

  return res.json();
}

export async function updateProfile(data: UpdateProfileRequest): Promise<UserProfile> {
  const response = await fetch(PROFILE_URL, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await readError(response, "Failed to update profile"));
  }
  return response.json();
}