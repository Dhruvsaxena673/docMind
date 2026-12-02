import { createContext } from "react";
import type { User } from "../types";
import type { LoginInput, RegisterInput } from "../api/auth.api";

export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (data: LoginInput) => Promise<void>;
  register: (data: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);