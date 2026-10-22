export interface partnerDTO {
  id: number;
  userName?: string;
  is_online: boolean;
  pathToProfileImage?: string;
  nativeLanguage?: string;
  targetLanguage?: string;
  languageLevel?: string;
  mutualRating: number;
  nationality: string
  preferredTopicsToDiscuss?: string;
  interest: number;
}