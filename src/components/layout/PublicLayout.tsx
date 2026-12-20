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
      <div className="min-h-screen flex flex-col bg-black text-white relative">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
        >
          <div className="absolute -top-52 right-[6%] w-[720px] h-[560px] rounded-full crimson-glow-orb blur-[120px] opacity-80" />
          <div className="absolute top-[52rem] -left-48 w-[600px] h-[520px] rounded-full crimson-glow-orb blur-[140px] opacity-55" />
        </div>

        <Navbar />

        <main className="flex-1 w-full">{children}</main>

        <footer className="border-t border-white/[0.08] bg-[#060606] mt-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <Link to="/" className="font-display text-lg font-bold tracking-tight text-white">
                {(profile.fullName || 'Harshul Jain').toLowerCase()}
                <span className="text-[#FF5B22]">.</span>
              </Link>
              <p className="text-xs text-[#8A8A8A]">
                © {new Date().getFullYear()} {profile.fullName || 'Harshul Jain'}. All rights reserved.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#8A8A8A]">
              <Link to="/projects" className="hover:text-white transition-colors whitespace-nowrap">
                Projects
              </Link>
              <Link to="/about" className="hover:text-[#FFFFFF] transition-colors whitespace-nowrap">
                About
              </Link>
              <Link to="/skills" className="hover:text-[#FFFFFF] transition-colors whitespace-nowrap">
                Skills
              </Link>
              <Link to="/journey" className="hover:text-[#FFFFFF] transition-colors whitespace-nowrap">
                Journey
              </Link>
              <Link to="/contact" className="hover:text-[#FFFFFF] transition-colors whitespace-nowrap">
                Contact
              </Link>
              {githubHref && (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFFFFF] transition-colors whitespace-nowrap"
                >
                  GitHub
                </a>
              )}
              {linkedinHref && (
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#FFFFFF] transition-colors whitespace-nowrap"
                >
                  LinkedIn
                </a>
              )}
            </div>
          </div>
        </footer>
      </div>
    </SmoothScroll>
  );
}
