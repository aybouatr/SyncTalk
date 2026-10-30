import type { Language } from "../types/language";

export async function getLanguages(signal?: AbortSignal): Promise<Language[]> {
  const response = await fetch("/api/languages", { signal });

  if (!response.ok) {
    throw new Error("Could not load the languages.");
  }
  return response.json();
}
