import type { UpdateProfileRequest, UserProfile } from "../types/user";
import { fetchWithRefresh } from "./fetchWithRefresh";

async function readError(response: Response, fallback: string): Promise<string> {
  const data = await response.json().catch(() => null);
  return data?.message || fallback;
}

export async function updateProfile(data: UpdateProfileRequest, id: number = 0): Promise<UserProfile> {
  const response = await fetchWithRefresh(`/api/Student/UpdateStudent?id=${id}`, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  console.log("response: ",response.status);

  if (!response.ok) {
    throw new Error(await readError(response, "Failed to update profile"));
  }
  return await response.json();
}