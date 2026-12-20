import { useState, type ReactNode } from 'react';
import {
  Award,
  Briefcase,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/src/contexts/AuthContext';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/skills', label: 'Skills', icon: Wrench },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/achievements', label: 'Achievements', icon: Award },
  { to: '/admin/profile', label: 'Profile', icon: User },
];

export function AdminLayout({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-white/[0.08] bg-[#080808] sticky top-0 h-screen">
        <div className="px-6 h-16 flex items-center border-b border-white/[0.08]">
          <Link to="/admin/dashboard" className="font-display text-lg font-semibold text-white">
            Portfolio Admin
          </Link>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 p-4 space-y-1 overflow-y-auto">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#FF5B22]/20 text-white'
                      : 'text-[#8A8A8A] hover:text-white hover:bg-white/[0.04]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/[0.08] space-y-3">
          {user?.email && (
            <p className="px-3 text-xs text-[#8A8A8A] truncate" title={user.email}>
              {user.email}
            </p>
          )}
          <div className="flex flex-col gap-1">
            <Link
              to="/"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#8A8A8A] hover:text-white hover:bg-white/[0.04] transition-colors"
            >
              <ExternalLink className="w-4 h-4 shrink-0" />
              <span>View Public Site</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#8A8A8A] hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer text-left"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-64 max-w-[82vw] bg-[#080808] border-r border-white/[0.08] flex flex-col h-full">
            <div className="px-5 h-16 flex items-center justify-between border-b border-white/[0.08]">
              <span className="font-display text-base font-semibold text-white">
                Portfolio Admin
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#8A8A8A] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#FF5B22]/20 text-white'
                          : 'text-[#8A8A8A] hover:text-white hover:bg-white/[0.04]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/[0.08] space-y-2">
              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#8A8A8A] hover:text-white"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View Public Site</span>
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#8A8A8A] hover:text-rose-300 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center justify-between border-b border-white/[0.08] bg-[#080808]/95 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open admin menu"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#8A8A8A] hover:text-white cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display text-sm font-semibold text-white truncate">
            {title}
          </span>
          <Link to="/" className="text-xs text-[#E5E5E5] whitespace-nowrap">
            Live Site
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
            <div className="space-y-1">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                {title}
              </h1>
              {subtitle && <p className="text-sm text-[#8A8A8A]">{subtitle}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
