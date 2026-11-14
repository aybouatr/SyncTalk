export interface UserProfile {
  id: number;
  username: string;
  email: string;
  joinDate: string; // DateTime -> ISO string
  interest: number; // long
  firstName: string | null;
  lastName: string | null;
  dateOfBirth: string | null; // DateTime?
  nativeLanguage: string | null;
  levelTargetLanguage: string | null;
  targetLanguage: string | null;
  nationality: string | null;
  phoneNumber: string | null;
  pathToProfileImage: string; // never null (default is "")
  preferredTopicsToDiscuss: string | null;
  numberOfCallsInteracted: number;
  numberOfHours: number;
}

export type UpdateProfileRequest = Partial<
  Pick<
    UserProfile,
    | 'interest'
    | 'firstName'
    | 'lastName'
    | 'dateOfBirth'
    | 'nativeLanguage'
    | 'targetLanguage'
    | 'nationality'
    | 'phoneNumber'
    | 'pathToProfileImage'
    | 'preferredTopicsToDiscuss'
  >
>;