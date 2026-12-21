import { useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { AuthContext, type User } from './auth-state';
import { authService } from '../services/authService';
import { normalizeError } from '../utils/api';
import { readStorage, writeStorage, removeStorage } from '../utils/storage';
import type { RegisterRequest } from '../types/api';
import { useCart } from '../hooks/useCart';

function restoreUser(): User | null {
  try {
    const saved: unknown = JSON.parse(readStorage('authUser') ?? 'null');
    // Display state only. Never restore client-supplied roles as verified access.
    if (
      saved &&
      typeof saved === 'object' &&
      'email' in saved &&
      typeof saved.email === 'string'
    )
      return { email: saved.email };
  } catch {
    /* Ignore invalid local display state. */
  }
  return null;
}
export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(restoreUser);
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const { clearCart } = useCart();
  useEffect(() => {
    if (user) writeStorage('authUser', JSON.stringify({ email: user.email }));
    else removeStorage('authUser');
  }, [user]);
  const authenticate = async (
    payload: RegisterRequest | { email: string; password: string },
    registration: boolean,
  ) => {
    if (busy.current) return false;
    busy.current = true;
    setLoading(true);
    setError(null);
    try {
      const result = registration
        ? await authService.register(payload as RegisterRequest)
        : await authService.login(payload);
      if (!result.success) {
        setError(result.message);
        return false;
      }
      if (!registration) setUser({ email: payload.email });
      return true;
    } catch (cause) {
      setError(normalizeError(cause).message);
      return false;
    } finally {
      busy.current = false;
      setLoading(false);
    }
  };
  const logout = () => {
    setUser(null);
    setError(null);
    removeStorage('authUser');
    clearCart();
  };
  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        error,
        login: (email, password) => authenticate({ email, password }, false),
        register: (payload) => authenticate(payload, true),
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
