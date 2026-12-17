import React, { createContext, useEffect, useState } from 'react';
import api from '../utils/api';

export interface User {
  id?: string;
  email: string;
  role?: string;
  name?: string;
}

interface AuthResult {
  success: boolean;
  message: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: { email: string; password: string; name?: string }) => Promise<boolean>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: false,
  error: null,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  login: async () => false,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  register: async () => false,
  logout: () => {},
});

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('authUser');
    if (stored) {
      try {
        const saved = JSON.parse(stored);
        if (typeof saved.email === 'string') {
          const displayUser: User = { email: saved.email };
          setUser(displayUser);
          localStorage.setItem('authUser', JSON.stringify(displayUser));
        } else {
          localStorage.removeItem('authUser');
        }
      } catch {
        localStorage.removeItem('authUser');
      }
    }
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.post<AuthResult>('/api/login', { email, password });
      if (!data.success) {
        setError(data.message);
        return false;
      }
      // Display state only; the API response no longer includes a user record.
      const displayUser: User = { email };
      setUser(displayUser);
      localStorage.setItem('authUser', JSON.stringify(displayUser));
      return true;
    } catch (err: any) {
      setError(err.message || 'Login failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: { email: string; password: string; name?: string }) => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.post<AuthResult>('/api/register', payload);
      if (!data.success) {
        setError(data.message);
        return false;
      }
      return true;
    } catch (err: any) {
      setError(err.message || 'Registration failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('authUser');
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, error, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

