import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/src/components/navigation/Navbar';
import { usePortfolio } from '@/src/contexts/PortfolioContext';
import { safeExternalHref } from '@/src/lib/validation';

export function PublicLayout({ children }: { children: ReactNode }) {
  const { profile } = usePortfolio();
  const githubHref = safeExternalHref(profile.githubUrl);
  const linkedinHref = safeExternalHref(profile.linkedinUrl);

  return (
    <div className="min-h-screen flex flex-col bg-[#080810] text-white relative">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
      >
        <div
          className="absolute -top-48 left-1/4 w-[680px] h-[520px] rounded-full opacity-[0.14] blur-[120px]"
          style={{ background: 'radial-gradient(circle, #8B5CF6 0%, transparent 70%)' }}
        />
        <div
          className="absolute top-[22rem] -right-32 w-[560px] h-[480px] rounded-full opacity-[0.10] blur-[120px]"
          style={{ background: 'radial-gradient(circle, #3B82F6 0%, transparent 70%)' }}
        />
      </div>

      <Navbar />

      <main className="flex-1 w-full">{children}</main>

      <footer className="border-t border-white/[0.08] bg-[#0B0B14]/70 mt-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <Link to="/" className="font-display text-base font-semibold text-white">
              {profile.fullName || 'Harshul Jain'}
            </Link>
            <p className="text-xs text-[#A1A1B5]">
              © {new Date().getFullYear()} {profile.fullName || 'Harshul Jain'}. All rights reserved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#A1A1B5]">
            <Link to="/projects" className="hover:text-white transition-colors whitespace-nowrap">
              Projects
            </Link>
            <Link to="/about" className="hover:text-white transition-colors whitespace-nowrap">
              About
            </Link>
            <Link to="/skills" className="hover:text-white transition-colors whitespace-nowrap">
              Skills
            </Link>
            <Link to="/journey" className="hover:text-white transition-colors whitespace-nowrap">
              Journey
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors whitespace-nowrap">
              Contact
            </Link>
            {githubHref && (
              <a
                href={githubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                GitHub
              </a>
            )}
            {linkedinHref && (
              <a
                href={linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                LinkedIn
              </a>
            )}
            <Link
              to="/admin/login"
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
