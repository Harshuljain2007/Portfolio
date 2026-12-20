import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_PUBLIC_PROFILE } from '@/src/lib/constants';
import { getFirestoreErrorMessage, getPublicProfile } from '@/src/lib/firestore';
import type { PublicProfile } from '@/src/types/portfolio';

interface PortfolioContextValue {
  profile: PublicProfile;
  profileLoading: boolean;
  profileError: string | null;
  refreshProfile: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<PublicProfile>({
    ...DEFAULT_PUBLIC_PROFILE,
    updatedAt: null,
    updatedBy: '',
  });
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  const refreshProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileError(null);
    try {
      const data = await getPublicProfile();
      setProfile(data);
    } catch (error) {
      setProfileError(
        getFirestoreErrorMessage(error, 'Unable to load latest profile details from the database.')
      );
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  const value = useMemo<PortfolioContextValue>(
    () => ({ profile, profileLoading, profileError, refreshProfile }),
    [profile, profileLoading, profileError, refreshProfile]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
