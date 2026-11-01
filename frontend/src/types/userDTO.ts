export interface userDTO {
  id: number;
  joinDate: string; // ISO date string from JSON
  interest: number;
  firstName: string;
  lastName: string;
  dateOfBirth: string; // ISO date string or null
  nativeLanguage: string;
  levelTargetLanguage: string;
  targetLanguage: string;
  nationality: string;
  phoneNumber: string;
  email: string;
  pathToProfileImage: string;
  preferredTopicsToDiscuss: string;
  numberofcallsIntiracte: number;
  numberofhours: number;
}