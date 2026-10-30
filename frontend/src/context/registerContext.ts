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
