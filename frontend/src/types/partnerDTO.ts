export interface partnerDTO {
  userId: number;
  userName: string;
  is_online: boolean;
  pathToProfileImage?: string;
  nativeLanguage: string;
  targetLanguage: string;
  languageLevel: string;
  mutualRating: number;
  nationality: string
  preferredTopicsToDiscuss: string;
  interest: number;
}