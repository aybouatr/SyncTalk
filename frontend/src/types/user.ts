// export interface UserProfile {
//   id: number;
//   username: string;
//   firstName: string;
//   lastName: string;
//   email: string;
//   joinDate: string;
//   dateOfBirth: string;
//   nationality: string;
//   phoneNumber: string;
//   nativeLanguage: string;
//   targetLanguage: string;
//   levelTargetLanguage: string;
//   interest: number;
//   preferredTopicsToDiscuss: string;
//   pathToProfileImage: string;
//   numberOfCallsInteracted: number;
//   numberOfHours: number;
// }

// What the user SEES: the full response of GET /api/users/profile
// What the user SEES: the full response of GET /api/users/profile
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

// What the user can CHANGE (your C# model). Every field is optional with PATCH.
// JoinDate is not here: the server sets it.
export type UpdateProfileRequest = Partial<
  Pick<
    UserProfile,
    | 'interest'
    | 'firstName'
    | 'lastName'
    | 'dateOfBirth'
    | 'nativeLanguage'
    | 'levelTargetLanguage'
    | 'targetLanguage'
    | 'nationality'
    | 'phoneNumber'
    | 'pathToProfileImage'
    | 'preferredTopicsToDiscuss'
  >
>;