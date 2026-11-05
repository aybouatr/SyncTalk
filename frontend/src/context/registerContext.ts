// import { createContext } from "react";
// import type { RegisterData } from "../types/register";

// export const EMPTY_REGISTER_DATA: RegisterData = {
//   username: "",
//   email: "",
//   password: "",
//   firstName: "",
//   lastName: "",
//   nickname: "",
//   sex: "",
//   dateOfBirth: "",
//   nationality: "",
//   phoneNumber: "",
//   pathToProfileImage: "",
//   interests: [],
//   preferredTopicsToDiscuss: "",
//   nativeLanguage: "",
//   targetLanguage: "",
//   levelTargetLanguage: "",
// };

// export type RegisterContextValue = {
//   data: RegisterData;
//   // Merge the fields of one step into the collected data
//   updateData: (patch: Partial<RegisterData>) => void;
//   reset: () => void;
// };

// export const RegisterContext = createContext<RegisterContextValue | null>(null);
import { createContext } from "react";
import type { RegisterData } from "../types/register";

export const EMPTY_REGISTER_DATA: RegisterData = {
  email: "", // for a Google user, this is filled from Google
  password: "", // stays empty for a Google user
  firstName: "", // for a Google user, this is filled from Google (the user can edit it)
  lastName: "", // for a Google user, this is filled from Google (the user can edit it)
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
  // Merge the fields of one step into the collected data
  updateData: (patch: Partial<RegisterData>) => void;
  reset: () => void;
};

export const RegisterContext = createContext<RegisterContextValue | null>(null);