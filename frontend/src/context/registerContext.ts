import { createContext } from "react";
import type { RegisterData } from "../types/register";

export const EMPTY_REGISTER_DATA: RegisterData = {
  email: "", // for a Google user, this is filled from Google
  password: "", 
  firstName: "", 
  lastName: "", 
  sex: "",
  dateOfBirth: "",
  nationality: "",
  phoneNumber: "",
  pathToProfileImage: "",
  interest: 0, // sum of valueToExtractInterests of the chosen interests (0 = not chosen yet)
  preferredTopicsToDiscuss: "",
  nativeLanguage: "",
  targetLanguage: "",
  levelTargetLanguage: "",
  authProvider: "email", // becomes "google" when the user starts with Google
  googleIdToken: "", // Google token, sent at the LAST step (empty for email sign up)
};

export type RegisterContextValue = {
  data: RegisterData;
  updateData: (patch: Partial<RegisterData>) => void;
  reset: () => void;
};
export const RegisterContext = createContext<RegisterContextValue | null>(null);