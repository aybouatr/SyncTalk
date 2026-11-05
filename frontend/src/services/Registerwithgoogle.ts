import type { RegisterData } from "../types/register";
// Change this path to the file where your AuthTokens type is
import type { AuthTokens } from "../types/auth";

const REGISTER_URL = "/api/auth/RegisterWithGoogle";

// Turns an ISO country code ("MA") into a country name ("Morocco").
// The backend example uses a name ("France"). If your backend wants the code, remove this.
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function countryName(code: string): string {
  if (!code) return "";
  try {
    return regionNames.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

// "intermediate" -> "Intermediate" (the backend example starts with a capital letter)
function capitalize(text: string): string {
  return text ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase() : text;
}

// Call this at the LAST step when data.authProvider === "google".
// It returns the tokens if the server sends them (so you can log the user in),
// or null if the server sends nothing.
// It throws an Error with a message that is safe to show in your AlertMessage.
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
      dateOfBirth: data.dateOfBirth.slice(0, 10), // "2000-02-09T00:00:00.000Z" -> "2000-02-09"
      nativeLanguage: data.nativeLanguage,
      targetLanguage: data.targetLanguage,
      levelTargetLanguage: capitalize(data.levelTargetLanguage),
      nationality: countryName(data.nationality),
      phoneNumber: data.phoneNumber,
      interest: data.interest, // the total, for example 258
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

  // The server may answer with tokens, or with nothing
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as AuthTokens;
  } catch {
    return null;
  }
}