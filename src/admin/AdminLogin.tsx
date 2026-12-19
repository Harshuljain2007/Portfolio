import { useEffect, useState } from 'react';
import { ArrowLeft, Shield } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LoadingState } from '@/src/components/common/LoadingState';
import { useAuth } from '@/src/contexts/AuthContext';

export function AdminLogin() {
  const { user, authReady, isAdmin, adminCheckComplete, authError, login, logout, clearAuthError } =
    useAuth();
  const [signingIn, setSigningIn] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/admin/dashboard';

  useEffect(() => {
    if (authReady && adminCheckComplete && user && isAdmin) {
      navigate(from, { replace: true });
    }
  }, [authReady, adminCheckComplete, user, isAdmin, navigate, from]);

  const handleGoogleLogin = async () => {
    clearAuthError();
    setSigningIn(true);
    try {
      await login();
    } finally {
      setSigningIn(false);
    }
  };

  if (!authReady || (user && !adminCheckComplete)) {
    return (
      <div className="min-h-screen bg-[#080810] text-white flex items-center justify-center">
        <LoadingState label="Checking session..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080810] text-white flex items-center justify-center p-5 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 25% 20%, rgba(139, 92, 246, 0.14), transparent 50%), radial-gradient(circle at 75% 80%, rgba(59, 130, 246, 0.10), transparent 50%)',
        }}
      />

      <div className="relative w-full max-w-md space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-[#A1A1B5] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </Link>

        <div className="portfolio-surface rounded-2xl p-8 space-y-6">
          <div className="space-y-3">
            <div className="w-11 h-11 rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[#C4B5FD] flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
              Admin Sign In
            </h1>
            <p className="text-sm text-[#A1A1B5] leading-relaxed">
              Sign in with the authorized Google account to manage projects, skills, milestones,
              and public profile details. Public registration is disabled.
            </p>
          </div>

          {user && !isAdmin && adminCheckComplete && (
            <div
              role="alert"
              className="rounded-lg bg-rose-500/10 border border-rose-500/25 p-4 space-y-2 text-sm text-rose-200"
            >
              <p className="font-medium">Unauthorized account</p>
              <p className="text-xs text-rose-200/80 leading-relaxed">
                Signed in as {user.email || user.uid}, which is not authorized for admin access.
              </p>
              <button
                type="button"
                onClick={() => void logout()}
                className="text-xs underline hover:text-white cursor-pointer"
              >
                Sign out and try another account
              </button>
            </div>
          )}

          {authError && (
            <p role="alert" className="text-sm text-rose-400">
              {authError}
            </p>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleGoogleLogin()}
            className="w-full py-3 px-4 rounded-lg text-sm font-medium bg-white text-[#080810] hover:bg-[#E4E4EE] transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
          >
            <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
