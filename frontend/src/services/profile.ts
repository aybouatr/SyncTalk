import type { UpdateProfileRequest, UserProfile } from "../types/user";
import { fetchWithRefresh } from "./fetchWithRefresh";

export async function updateProfile(data: UpdateProfileRequest, id: number = 0): Promise<UserProfile> {
  const response = await fetchWithRefresh(`/api/Student/UpdateStudent?id=${id}`, {
    method: 'PUT',
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }
  return await response.json();
}