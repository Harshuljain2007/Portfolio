import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Download, Github, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/src/components/common/EmptyState';
import { ProjectCard } from '@/src/components/projects/ProjectCard';
import { usePortfolio } from '@/src/contexts/PortfolioContext';
import { HERO_VISUAL_URL, SKILL_CATEGORIES } from '@/src/lib/constants';
import { getPublishedProjects, getSkills } from '@/src/lib/firestore';
import { resolveAssetUrl, safeExternalHref } from '@/src/lib/validation';
import type { Project, Skill } from '@/src/types/portfolio';

export function Home() {
  const { profile } = usePortfolio();
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [resumeNotice, setResumeNotice] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);

    Promise.all([getPublishedProjects(), getSkills()])
      .then(([projData, skillData]) => {
        if (!active) return;
        setProjects(projData);
        setSkills(skillData);
      })
      .catch(() => {
        if (!active) return;
        setLoadError('Unable to load portfolio items right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const featuredProjects = useMemo(() => {
    const featured = projects.filter((p) => p.featured);
    return (featured.length > 0 ? featured : projects).slice(0, 3);
  }, [projects]);

  const skillsByCategory = useMemo(() => {
    return SKILL_CATEGORIES.map((category) => ({
      category,
      items: skills.filter((s) => s.category === category),
    }));
  }, [skills]);

  const githubHref = safeExternalHref(profile.githubUrl);
  const linkedinHref = safeExternalHref(profile.linkedinUrl);
  const resumeHref = safeExternalHref(profile.resumeUrl);

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div
          aria-hidden="true"
          className="absolute inset-0 portfolio-grid-backdrop opacity-60 pointer-events-none"
        />

        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 flex flex-col justify-center space-y-7"
            >
              <div className="space-y-4">
                <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#C4B5FD]">
                  {profile.fullName || 'Harshul Jain'}
                </p>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-white text-balance">
                  {profile.headline || 'Building Intelligence. Creating Impact.'}
                </h1>
                <p className="text-base sm:text-lg text-[#A1A1B5] leading-relaxed max-w-[60ch]">
                  {profile.shortIntro}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/projects"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-[#8B5CF6] to-[#3B82F6] hover:opacity-95 transition-opacity whitespace-nowrap"
                >
                  <span>View My Work</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-lg text-sm font-medium text-white border border-white/15 bg-white/[0.03] hover:bg-white/[0.07] hover:border-[#8B5CF6]/40 transition-colors whitespace-nowrap"
                >
                  About Me
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#A1A1B5]">
                {githubHref ? (
                  <a
                    href={githubHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-white transition-colors whitespace-nowrap"
                  >
                    <Github className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>
                ) : (
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 hover:text-white transition-colors whitespace-nowrap"
                  >
                    <Github className="w-4 h-4" />
                    <span>GitHub</span>
                  </Link>
                )}

                {linkedinHref ? (
                  <a
                    href={linkedinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-white transition-colors whitespace-nowrap"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                ) : (
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 hover:text-white transition-colors whitespace-nowrap"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </Link>
                )}

                {resumeHref ? (
                  <a
                    href={resumeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-white transition-colors whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>Resume</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setResumeNotice((prev) => !prev)}
                    className="inline-flex items-center gap-2 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Resume</span>
                  </button>
                )}
              </div>

              {resumeNotice && !resumeHref && (
                <p className="text-xs text-[#A1A1B5] max-w-md">
                  Resume link has not been published yet. You can add a verified resume URL anytime
                  from the Profile section in the Admin Dashboard.
                </p>
              )}
            </motion.div>

            {/* Right Visual Column */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
              className="lg:col-span-5 flex"
            >
              <div className="relative w-full min-h-[280px] sm:min-h-[340px] lg:min-h-full rounded-2xl overflow-hidden portfolio-surface">
                <img
                  src={resolveAssetUrl(HERO_VISUAL_URL)}
                  alt="Abstract dark glass architectural monolith illuminated by subtle violet and cobalt light"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#080810]/60 via-transparent to-[#080810]/10 pointer-events-none"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Featured Projects
            </h2>
            <p className="text-sm sm:text-base text-[#A1A1B5]">
              Selected work published from the portfolio workspace.
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C4B5FD] hover:text-white transition-colors whitespace-nowrap"
          >
            <span>Explore all projects</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="portfolio-surface-subtle rounded-2xl h-[360px] animate-pulse"
              />
            ))}
          </div>
        ) : loadError ? (
          <EmptyState
            title="Projects temporarily unavailable"
            description={loadError}
          />
        ) : featuredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Project case studies are being curated"
            description="Initial portfolio projects are currently held in draft inside the private admin dashboard. Publish any project there to feature it publicly here."
            action={
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg border border-white/15 text-white hover:border-[#8B5CF6]/50 transition-colors"
              >
                <span>Open Projects Gallery</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
        )}
      </section>

      {/* Skills Overview */}
      <section className="border-y border-white/[0.06] bg-[#10101C]/45">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Technical Focus & Skills
              </h2>
              <p className="text-sm sm:text-base text-[#A1A1B5]">
                Core disciplines organized cleanly across AI, data, and full-stack engineering.
              </p>
            </div>
            <Link
              to="/skills"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C4B5FD] hover:text-white transition-colors whitespace-nowrap"
            >
              <span>View full skills index</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
            {skillsByCategory.slice(0, 6).map(({ category, items }) => (
              <div
                key={category}
                className="pt-5 border-t border-white/[0.1] space-y-2.5"
              >
                <h3 className="font-display text-base font-semibold text-white">
                  {category}
                </h3>
                {items.length > 0 ? (
                  <p className="text-sm text-[#A1A1B5] leading-relaxed">
                    {items.map((skill) => skill.name).join(' · ')}
                  </p>
                ) : (
                  <p className="text-sm text-[#A1A1B5]/70">
                    Entries can be added and ordered via the admin dashboard.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Short Introduction */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              About Harshul
            </h2>
            <p className="text-sm text-[#A1A1B5]">
              Learning through architecture, research, and practical software.
            </p>
          </div>
          <div className="lg:col-span-8 space-y-6">
            <p className="text-base text-[#D4D4E4] leading-relaxed max-w-[68ch]">
              {profile.aboutIntro}
            </p>
            <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-[#C4B5FD] hover:text-white transition-colors"
              >
                <span>Read full background</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/journey"
                className="inline-flex items-center gap-1.5 text-[#A1A1B5] hover:text-white transition-colors"
              >
                <span>View journey & milestones</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-8">
        <div className="portfolio-surface rounded-2xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white text-balance">
              Interested in collaborating or discussing an idea?
            </h2>
            <p className="text-sm sm:text-base text-[#A1A1B5] leading-relaxed">
              Reach out for research discussions, project collaborations, internships, or technical conversations.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-medium text-white bg-[#8B5CF6] hover:bg-[#7C3AED] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Start a Conversation</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
