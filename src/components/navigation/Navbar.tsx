import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/projects', label: 'Projects' },
  { to: '/about', label: 'About' },
  { to: '/skills', label: 'Skills' },
  { to: '/journey', label: 'Journey' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'portfolio-glass border-b border-white/[0.1]'
          : 'bg-black/75 backdrop-blur-md border-b border-white/[0.05]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Minimal lowercase wordmark with orange dot signature */}
        <Link
          to="/"
          className="font-display text-xl font-bold tracking-[-0.03em] text-white hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
        >
          harshul<span className="text-[#FF5B22]">.</span>
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative py-1 text-xs font-medium uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-white' : 'text-[#8A8A8A] hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#FF5B22] transition-all duration-300 origin-left ${
                      isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Crisp monochrome white CTA + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/contact"
            className="hidden md:inline-flex items-center gap-1.5 pl-4 pr-2.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] rounded-full bg-white text-black hover:bg-[#E5E5E5] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Contact</span>
            <span className="w-5 h-5 rounded-full bg-black text-white flex items-center justify-center">
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#8A8A8A] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/[0.08] bg-[#080808] px-5 py-4 space-y-1"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `block px-3.5 py-3 rounded-xl text-sm font-medium uppercase tracking-[0.1em] transition-colors ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-[#8A8A8A] hover:text-white hover:bg-white/[0.05]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/contact"
            className="block mt-2 px-4 py-3 rounded-full text-sm font-semibold text-center text-black bg-white hover:bg-[#E5E5E5] transition-colors"
          >
            Contact
          </Link>
        </nav>
      )}
    </header>
  );
}
