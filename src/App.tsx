import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AchievementsManager } from '@/src/admin/AchievementsManager';
import { AdminDashboard } from '@/src/admin/AdminDashboard';
import { AdminLogin } from '@/src/admin/AdminLogin';
import { ExperienceManager } from '@/src/admin/ExperienceManager';
import { ProfileManager } from '@/src/admin/ProfileManager';
import { ProjectManager } from '@/src/admin/ProjectManager';
import { SkillsManager } from '@/src/admin/SkillsManager';
import { AdminGuard } from '@/src/components/admin/AdminGuard';
import { ErrorBoundary } from '@/src/components/common/ErrorBoundary';
import { PublicLayout } from '@/src/components/layout/PublicLayout';
import { AuthProvider } from '@/src/contexts/AuthContext';
import { PortfolioProvider } from '@/src/contexts/PortfolioContext';
import { About } from '@/src/pages/About';
import { Contact } from '@/src/pages/Contact';
import { Home } from '@/src/pages/Home';
import { Journey } from '@/src/pages/Journey';
import { ProjectDetails } from '@/src/pages/ProjectDetails';
import { Projects } from '@/src/pages/Projects';
import { Skills } from '@/src/pages/Skills';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <PortfolioProvider>
            <BrowserRouter basename={import.meta.env.BASE_URL}>
              <ScrollToTop />
              <Routes>
                {/* Public Portfolio Routes */}
                <Route
                  path="/"
                  element={
                    <PublicLayout>
                      <Home />
                    </PublicLayout>
                  }
                />
                <Route
                  path="/projects"
                  element={
                    <PublicLayout>
                      <Projects />
                    </PublicLayout>
                  }
                />
                <Route
                  path="/projects/:slug"
                  element={
                    <PublicLayout>
                      <ProjectDetails />
                    </PublicLayout>
                  }
                />
                <Route
                  path="/about"
                  element={
                    <PublicLayout>
                      <About />
                    </PublicLayout>
                  }
                />
                <Route
                  path="/skills"
                  element={
                    <PublicLayout>
                      <Skills />
                    </PublicLayout>
                  }
                />
                <Route
                  path="/journey"
                  element={
                    <PublicLayout>
                      <Journey />
                    </PublicLayout>
                  }
                />
                <Route
                  path="/contact"
                  element={
                    <PublicLayout>
                      <Contact />
                    </PublicLayout>
                  }
                />

                {/* Admin Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route
                  path="/admin"
                  element={<Navigate to="/admin/dashboard" replace />}
                />
                <Route
                  path="/admin/dashboard"
                  element={
                    <AdminGuard>
                      <AdminDashboard />
                    </AdminGuard>
                  }
                />
                <Route
                  path="/admin/projects"
                  element={
                    <AdminGuard>
                      <ProjectManager />
                    </AdminGuard>
                  }
                />
                <Route
                  path="/admin/skills"
                  element={
                    <AdminGuard>
                      <SkillsManager />
                    </AdminGuard>
                  }
                />
                <Route
                  path="/admin/experience"
                  element={
                    <AdminGuard>
                      <ExperienceManager />
                    </AdminGuard>
                  }
                />
                <Route
                  path="/admin/achievements"
                  element={
                    <AdminGuard>
                      <AchievementsManager />
                    </AdminGuard>
                  }
                />
                <Route
                  path="/admin/profile"
                  element={
                    <AdminGuard>
                      <ProfileManager />
                    </AdminGuard>
                  }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </PortfolioProvider>
        </AuthProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
