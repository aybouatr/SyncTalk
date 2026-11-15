export type Sex = "female" | "male";

export type RegisterData = {
  // Register
  email: string;
  password: string;
  // CompleteProfile
  firstName: string;
  lastName: string;
  sex: Sex | "";
  dateOfBirth: string;
  nationality: string; 
  // SetPhoneNumber
  phoneNumber: string;
  pathToProfileImage: string;
  interest: number;
  preferredTopicsToDiscuss: string;
  nativeLanguage: string;
  targetLanguage: string;
  levelTargetLanguage: string;
  authProvider: "email" | "google"; 
  googleIdToken: string;
};