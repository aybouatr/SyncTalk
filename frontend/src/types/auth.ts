export type AlertKind = "loading" | "success" | "warning";

export type AlertState = {
  kind: AlertKind;
  text: string;
} | null;

export type SocialProvider = "Google" | "Facebook";