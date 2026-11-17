import type { RegisterData } from "../types/register";
import type { AuthTokens } from "../types/auth";

const REGISTER_URL = "/api/auth/RegisterWithGoogle";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function countryName(code: string): string {
  if (!code) return "";
  try {
    return regionNames.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}


function capitalize(text: string): string {
  return text ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase() : text;
}

export async function registerWithGoogle(data: RegisterData): Promise<AuthTokens | null> {
  if (data.authProvider !== "google" || !data.googleIdToken) {
    throw new Error("Your Google session is missing. Please sign up with Google again.");
  }

  const res = await fetch(REGISTER_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      token: data.googleIdToken,
      firstName: data.firstName,
      lastName: data.lastName,
      dateOfBirth: data.dateOfBirth.slice(0, 10),
      nativeLanguage: data.nativeLanguage,
      targetLanguage: data.targetLanguage,
      levelTargetLanguage: capitalize(data.levelTargetLanguage),
      nationality: countryName(data.nationality),
      phoneNumber: data.phoneNumber,
      interest: data.interest,
      pathToProfileImage: data.pathToProfileImage,
      preferredTopicsToDiscuss: data.preferredTopicsToDiscuss,
    }),
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Your Google session expired. Please sign up with Google again.");
    }
    if (res.status === 409) {
      throw new Error("This Google account already has an account. Please log in.");
    }
    throw new Error(`Server error ${res.status}`);
  }

  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as AuthTokens;
  } catch {
    return null;
  }
}