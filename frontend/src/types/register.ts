// export type Sex = "female" | "male";

// export type RegisterData = {
//   // Register
//   username: string;
//   email: string;
//   password: string;
//   // CompleteProfile
//   firstName: string;
//   lastName: string;
//   nickname: string;
//   sex: Sex | "";
//   // SetYourProfile
//   dateOfBirth: string; // ISO, e.g. "2000-02-09T00:00:00.000Z"
//   nationality: string; // ISO code, e.g. "MA"
//   // SetPhoneNumber
//   phoneNumber: string; // e.g. "+212612345678", "" if skipped
//   pathToProfileImage: string; // no upload step yet, always ""
//   // Interesting
//   interests: string[];
//   // Topics
//   preferredTopicsToDiscuss: string; // free text shown on the profile, max 150 chars
//   // LanguageLevel
//   nativeLanguage: string; // language the user speaks, e.g. "Arabic"
//   targetLanguage: string; // language the user wants to learn, e.g. "French"
//   levelTargetLanguage: string; // "beginner" | "intermediate" | "advanced"
// };

export type Sex = "female" | "male";

export type RegisterData = {
  // Register
  email: string;
  password: string;
  // CompleteProfile
  firstName: string;
  lastName: string;
  sex: Sex | "";
  // SetYourProfile
  dateOfBirth: string; // ISO, e.g. "2000-02-09T00:00:00.000Z"
  nationality: string; // ISO code, e.g. "MA"
  // SetPhoneNumber
  phoneNumber: string; // e.g. "+212612345678", "" if skipped
  pathToProfileImage: string; // no upload step yet, always ""
  // Interesting
  interest: number; // NEW: one interest id for the backend, 0 = not chosen yet
  // Topics
  preferredTopicsToDiscuss: string; // free text shown on the profile, max 150 chars
  // LanguageLevel
  nativeLanguage: string; // language the user speaks, e.g. "Arabic"
  targetLanguage: string; // language the user wants to learn, e.g. "French"
  levelTargetLanguage: string; // "beginner" | "intermediate" | "advanced"
  authProvider: "email" | "google"; // becomes "google" when the user starts with Google
  googleIdToken: string; // Google token, sent at the LAST step (empty for email sign up)
};