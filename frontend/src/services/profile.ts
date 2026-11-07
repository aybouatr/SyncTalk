import type { UpdateProfileRequest, UserProfile } from "../types/user";
import { getAccessToken } from "./authStorage";

async function readError(response: Response, fallback: string): Promise<string> {
  const data = await response.json().catch(() => null);
  return data?.message || fallback;
}

export async function updateProfile(data: UpdateProfileRequest, id: number = 0): Promise<UserProfile> {
  const response = await fetch(`/api/Student/UpdateStudent?id=${id}`, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getAccessToken()}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await readError(response, "Failed to update profile"));
  }
  return await response.json();
}