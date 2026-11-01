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
  username: "",
  email: "",
  password: "",
  firstName: "",
  lastName: "",
  nickname: "",
  sex: "",
  dateOfBirth: "",
  nationality: "",
  phoneNumber: "",
  pathToProfileImage: "",
  interests: [],
  interest: 0, // NEW: one interest id for the backend (0 = not chosen yet)
  preferredTopicsToDiscuss: "",
  nativeLanguage: "",
  targetLanguage: "",
  levelTargetLanguage: "",
};

export type RegisterContextValue = {
  data: RegisterData;
  // Merge the fields of one step into the collected data
  updateData: (patch: Partial<RegisterData>) => void;
  reset: () => void;
};

export const RegisterContext = createContext<RegisterContextValue | null>(null);