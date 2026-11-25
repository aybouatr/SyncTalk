export interface UserProfile {
  id: number;
  username: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  dateOfBirth: string | null;
  nationality: string | null;
  phoneNumber: string | null;
  nativeLanguage: string | null;
  targetLanguage: string | null;
  levelTargetLanguage: string | null;
  pathToProfileImage: string | null;
  preferredTopicsToDiscuss: string | null;
  interest: number;
  joinDate: string;
  numberOfCallsInteracted: number;
  numberOfHours: number;
}

export type UpdateProfileRequest = Partial<
  Pick<
    UserProfile,
    | "interest"
    | "firstName"
    | "lastName"
    | "dateOfBirth"
    | "nativeLanguage"
    | "targetLanguage"
    | "nationality"
    | "phoneNumber"
    | "pathToProfileImage"
    | "preferredTopicsToDiscuss"
  >
>;