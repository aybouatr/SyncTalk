export interface StudentResponseDTO {
  id: number;
  joinDate: string; // ISO date string from JSON
  interest: number;
  firstName: string | null;
  lastName: string | null;
  dateOfBirth: string | null; // ISO date string or null
  nativeLanguage: string | null;
  levelTargetLanguage: string | null;
  targetLanguage: string | null;
  nationality: string | null;
  phoneNumber: string | null;
  email: string | null;
  pathToProfileImage: string;
  preferredTopicsToDiscuss: string | null;
  numberofcallsIntiracte: number;
  numberofhours: number;
}