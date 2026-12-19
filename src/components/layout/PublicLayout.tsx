import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { SmoothScroll } from '@/src/components/common/SmoothScroll';
import { Navbar } from '@/src/components/navigation/Navbar';
import { usePortfolio } from '@/src/contexts/PortfolioContext';
import { safeExternalHref } from '@/src/lib/validation';

export function PublicLayout({ children }: { children: ReactNode }) {
  const { profile } = usePortfolio();
  const githubHref = safeExternalHref(profile.githubUrl);
  const linkedinHref = safeExternalHref(profile.linkedinUrl);

  return (
    <SmoothScroll>
      <div className="min-h-screen flex flex-col bg-[#050505] text-[#F5F3EF] relative">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
        >
          <div className="absolute -top-48 right-[8%] w-[680px] h-[540px] rounded-full crimson-glow-orb blur-[110px] opacity-85" />
          <div className="absolute top-[52rem] -left-44 w-[580px] h-[500px] rounded-full crimson-glow-orb blur-[130px] opacity-55" />
        </div>

        <Navbar />

        <main className="flex-1 w-full">{children}</main>

        <footer className="border-t border-white/[0.08] bg-[#080707] mt-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <Link to="/" className="font-display text-base font-bold text-[#F5F3EF]">
                {profile.fullName || 'Harshul Jain'}
              </Link>
              <p className="text-xs text-[#9B9590]">
                © {new Date().getFullYear()} {profile.fullName || 'Harshul Jain'}. All rights reserved.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#9B9590]">
              <Link to="/projects" className="hover:text-[#F5F3EF] transition-colors whitespace-nowrap">
                Projects
              </Link>
              <Link to="/about" className="hover:text-[#F5F3EF] transition-colors whitespace-nowrap">
                About
              </Link>
              <Link to="/skills" className="hover:text-[#F5F3EF] transition-colors whitespace-nowrap">
                Skills
              </Link>
              <Link to="/journey" className="hover:text-[#F5F3EF] transition-colors whitespace-nowrap">
                Journey
              </Link>
              <Link to="/contact" className="hover:text-[#F5F3EF] transition-colors whitespace-nowrap">
                Contact
              </Link>
              {githubHref && (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F5F3EF] transition-colors whitespace-nowrap"
                >
                  GitHub
                </a>
              )}
              {linkedinHref && (
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F5F3EF] transition-colors whitespace-nowrap"
                >
                  LinkedIn
                </a>
              )}
              <Link
                to="/admin/login"
                className="text-[#F2B49A] hover:text-[#FF4D2D] transition-colors whitespace-nowrap"
              >
                Admin
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </SmoothScroll>
  );
}
