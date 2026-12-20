import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { LoadingState } from '@/src/components/common/LoadingState';
import { useAuth } from '@/src/contexts/AuthContext';

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user, authReady, isAdmin, adminCheckComplete, logout } = useAuth();
  const location = useLocation();

  if (!authReady || !adminCheckComplete) {
    return (
      <div className="min-h-screen bg-[#000000] text-white flex items-center justify-center">
        <LoadingState label="Verifying administrator session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#000000] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full portfolio-surface rounded-2xl p-8 space-y-5 text-center">
          <div className="w-12 h-12 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-semibold text-white">Access Denied</h1>
            <p className="text-sm text-[#8A8A8A] leading-relaxed">
              This account ({user.email || 'unknown'}) is not authorized to access the portfolio
              admin dashboard. Firestore security rules independently block unauthorized writes.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void logout()}
              className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#FF5B22] text-[#000000] font-semibold hover:bg-[#FF7240] transition-colors cursor-pointer"
            >
              Sign Out
            </button>
            <Link
              to="/"
              className="px-5 py-2.5 text-sm font-medium rounded-lg border border-white/15 text-white hover:border-white/30 transition-colors"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
