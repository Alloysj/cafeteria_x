import { createContext } from 'react';
import type { RegisterRequest } from '../types/api';
export type Role = 'customer' | 'cashier' | 'cook' | 'admin';
export type User = {
  email: string;
  id?: string;
  name?: string;
  role?: Role;
  isDemo?: boolean;
};
export type AuthState = {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<Role | null>;
  register: (payload: RegisterRequest) => Promise<boolean>;
  logout: () => void;
};
export const AuthContext = createContext<AuthState | null>(null);
