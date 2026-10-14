export interface StudentPartnerDTO {
  id: number;
  userName?: string;
  nativeLanguage?: string;
  targetLanguage?: string;
  languageLevel?: string;
  mutualRating: number;
  preferredTopicsToDiscuss?: string;
  interest: number;
}