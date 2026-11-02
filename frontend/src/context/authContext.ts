import { createContext } from "react";

export type AuthContextValue = {
  token: string | null;
  isAuthenticated: boolean;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
