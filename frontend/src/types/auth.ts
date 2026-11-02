export type AlertKind = "loading" | "success" | "warning";

export type AlertState = {
  kind: AlertKind;
  text: string;
} | null;

export type SocialProvider = "Google" | "Facebook";

export type LoginCredentials = {
  email: string;
  password: string;
};

// What the server sends back after login (never the password)
export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};