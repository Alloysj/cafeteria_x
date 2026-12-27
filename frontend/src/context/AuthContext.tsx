import { useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { AuthContext, type User } from './auth-state';
import { authService } from '../services/authService';
import { normalizeError } from '../utils/api';
import { readStorage, writeStorage, removeStorage } from '../utils/storage';
import type { RegisterRequest } from '../types/api';
import { useCart } from '../hooks/useCart';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from './demo-accounts';
import type { Role } from './auth-state';

function isRole(value: unknown): value is Role {
  return (
    value === 'customer' ||
    value === 'cashier' ||
    value === 'cook' ||
    value === 'admin'
  );
}

function restoreUser(): User | null {
  try {
    const saved: unknown = JSON.parse(readStorage('authUser') ?? 'null');
    if (
      saved &&
      typeof saved === 'object' &&
      'email' in saved &&
      typeof saved.email === 'string'
    ) {
      // Demo roles are presentation-only; real authorization remains server-owned.
      if (
        'isDemo' in saved &&
        saved.isDemo === true &&
        'role' in saved &&
        isRole(saved.role)
      )
        return {
          email: saved.email,
          role: saved.role,
          isDemo: true,
          ...('name' in saved && typeof saved.name === 'string'
            ? { name: saved.name }
            : {}),
        };
    }
  } catch {
    /* Ignore invalid local display state. */
  }
  return null;
}
export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(restoreUser);
  const [isLoading, setLoading] = useState(
    () => !restoreUser()?.isDemo,
  );
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const sessionStarted = useRef(false);
  const { clearCart } = useCart();
  useEffect(() => {
    if (user?.isDemo) writeStorage('authUser', JSON.stringify(user));
    else removeStorage('authUser');
  }, [user]);
  useEffect(() => {
    if (user?.isDemo) {
      sessionStarted.current = true;
      setLoading(false);
      return;
    }
    if (sessionStarted.current) return;
    sessionStarted.current = true;
    let active = true;
    void authService
      .session()
      .then(({ user: account }) => {
        if (active) setUser(account);
      })
      .catch((cause) => {
        const failure = normalizeError(cause);
        if (active && failure.kind !== 'unauthorized')
          setError(failure.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.isDemo]);
  const register = async (payload: RegisterRequest) => {
    if (busy.current) return false;
    busy.current = true;
    setLoading(true);
    setError(null);
    try {
      const result = await authService.register(payload);
      if (!result.success) {
        setError(result.message);
        return false;
      }
      return true;
    } catch (cause) {
      setError(normalizeError(cause).message);
      return false;
    } finally {
      busy.current = false;
      setLoading(false);
    }
  };
  const login = async (email: string, password: string): Promise<Role | null> => {
    const normalizedEmail = email.trim().toLowerCase();
    const demoAccount = DEMO_ACCOUNTS.find(
      (account) => account.email === normalizedEmail,
    );
    if (busy.current) return null;
    busy.current = true;
    setLoading(true);
    setError(null);
    try {
      if (demoAccount) {
        if (password !== DEMO_PASSWORD) {
          setError('Use the demo password shown above.');
          return null;
        }
        setUser({
          email: demoAccount.email,
          name: demoAccount.name,
          role: demoAccount.role,
          isDemo: true,
        });
        return demoAccount.role;
      }

      const result = await authService.login({
        email: normalizedEmail,
        password,
      });
      if (!result.success) {
        setError(result.message);
        return null;
      }
      if (!result.user) {
        setError('The login response did not include an account.');
        return null;
      }
      setUser(result.user);
      return result.user.role;
    } catch (cause) {
      setError(normalizeError(cause).message);
      return null;
    } finally {
      busy.current = false;
      setLoading(false);
    }
  };
  const logout = () => {
    if (user && !user.isDemo)
      void authService.logout().catch((cause) => {
        setError(normalizeError(cause).message);
      });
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
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
