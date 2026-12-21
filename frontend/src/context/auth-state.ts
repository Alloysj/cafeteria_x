import { createContext } from 'react';
import type { RegisterRequest } from '../types/api';
export type Role = 'customer' | 'cashier' | 'cook' | 'admin';
export type User = { email: string; id?: string; name?: string; role?: Role };
export type AuthState = {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (payload: RegisterRequest) => Promise<boolean>;
  logout: () => void;
};
export const AuthContext = createContext<AuthState | null>(null);
