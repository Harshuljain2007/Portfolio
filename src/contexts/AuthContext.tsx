import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from 'firebase/auth';
import {
  checkIsAuthorizedAdmin,
  signInWithGoogle,
  signOutAdmin,
  subscribeToAuthState,
} from '@/src/lib/auth';
import { testFirestoreConnection } from '@/src/lib/firebase';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminCheckComplete: boolean;
  authError: string | null;
  login: () => Promise<User | null>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckComplete, setAdminCheckComplete] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    void testFirestoreConnection();

    const unsubscribe = subscribeToAuthState((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setIsAdmin(false);
        setAdminCheckComplete(true);
        return;
      }

      setAdminCheckComplete(false);
      void checkIsAuthorizedAdmin(nextUser)
        .then((allowed) => {
          setIsAdmin(allowed);
        })
        .catch(() => {
          setIsAdmin(false);
        })
        .finally(() => {
          setAdminCheckComplete(true);
        });
    });

    return unsubscribe;
  }, []);

  const login = useCallback(async () => {
    setAuthError(null);
    try {
      const signedInUser = await signInWithGoogle();
      return signedInUser;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to sign in with Google.';
      if (message.includes('popup-closed-by-user')) {
        setAuthError('Sign-in was cancelled before completing.');
      } else {
        setAuthError(message);
      }
      return null;
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    await signOutAdmin();
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authReady,
      isAdmin,
      adminCheckComplete,
      authError,
      login,
      logout,
      clearAuthError,
    }),
    [user, authReady, isAdmin, adminCheckComplete, authError, login, logout, clearAuthError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
