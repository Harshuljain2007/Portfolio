import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Download, Eye, Github, Linkedin, Minus, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/src/components/common/EmptyState';
import { ProjectArtwork } from '@/src/components/common/ProjectArtwork';
import { RotatingBadge } from '@/src/components/common/RotatingBadge';
import { ProjectCard } from '@/src/components/projects/ProjectCard';
import { ProjectPreviewModal } from '@/src/components/projects/ProjectPreviewModal';
import { usePortfolio } from '@/src/contexts/PortfolioContext';
import { HERO_VISUAL_URL, SKILL_CATEGORIES } from '@/src/lib/constants';
import { getPublishedProjects, getSkills } from '@/src/lib/firestore';
import { resolveAssetUrl, safeExternalHref } from '@/src/lib/validation';
import type { Project, Skill } from '@/src/types/portfolio';

const MARQUEE_ITEMS = [
  'Artificial Intelligence',
  'Data Science',
  'Large Language Models',
  'Full Stack Development',
  'Automation Systems',
  'Applied Research',
];

const EASE_EXPO = [0.16, 1, 0.3, 1] as const;

export function Home() {
  const { profile } = usePortfolio();
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [resumeNotice, setResumeNotice] = useState(false);
  const [openCategory, setOpenCategory] = useState<string | null>(SKILL_CATEGORIES[0]);
  const [previewProject, setPreviewProject] = useState<Project | null>(null);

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
    return (featured.length > 0 ? featured : projects).slice(0, 4);
  }, [projects]);

  const primaryFeatured = featuredProjects[0] ?? null;
  const secondaryFeatured = featuredProjects.slice(1, 4);

  const skillsByCategory = useMemo(() => {
    return SKILL_CATEGORIES.map((category) => ({
      category,
      items: skills.filter((s) => s.category === category),
    }));
  }, [skills]);

  const githubHref = safeExternalHref(profile.githubUrl);
  const linkedinHref = safeExternalHref(profile.linkedinUrl);
  const resumeHref = safeExternalHref(profile.resumeUrl);

  // Split headline smoothly so final word renders in warm italic editorial serif
  const headlineRaw = (profile.headline || 'Building Intelligence. Creating Impact.').trim();
  const headlineParts = headlineRaw.split(/\s+/);
  const headlineLead = headlineParts.length > 1 ? headlineParts.slice(0, -1).join(' ') : '';
  const headlineAccent = headlineParts[headlineParts.length - 1] || headlineRaw;

  return (
    <div className="relative overflow-x-clip">
      {/* 01. Stark Monochrome Split Hero */}
      <section className="relative min-h-[calc(100svh-4rem)] flex items-center border-b border-white/[0.07] overflow-hidden bg-black">
        <div
          aria-hidden="true"
          className="absolute inset-0 portfolio-grid-backdrop opacity-50 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute right-[-6rem] top-10 w-[560px] h-[560px] rounded-full crimson-glow-orb blur-[100px] pointer-events-none"
        />

        <div className="relative w-full max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Typography Column */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE_EXPO }}
              className="lg:col-span-7 flex flex-col justify-center space-y-8"
            >
              <div className="space-y-6">
                <p className="font-mono text-xs tracking-[0.24em] uppercase text-[#8A8A8A] inline-flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF5B22]" aria-hidden="true" />
                  <span>{profile.fullName || 'Harshul Jain'}</span>
                </p>
                <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.5rem] font-semibold leading-[1.02] tracking-[-0.035em] text-white text-balance">
                  {headlineLead ? (
                    <>
                      {headlineLead}{' '}
                      <span className="text-[#787878] font-normal">
                        {headlineAccent}
                      </span>
                      <span className="text-[#FF5B22]">.</span>
                    </>
                  ) : (
                    <>
                      {headlineAccent}
                      <span className="text-[#FF5B22]">.</span>
                    </>
                  )}
                </h1>
                <p className="text-base sm:text-lg text-[#8A8A8A] leading-relaxed max-w-[54ch]">
                  {profile.shortIntro}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2.5 pl-6 pr-3 py-2.5 rounded-full text-sm font-semibold text-black bg-white hover:bg-[#E5E5E5] transition-all duration-300 whitespace-nowrap"
                >
                  <span>View My Work</span>
                  <span className="w-7 h-7 rounded-full bg-black text-white flex items-center justify-center">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-medium text-white border border-white/20 bg-transparent hover:bg-white/[0.06] hover:border-white/40 transition-colors whitespace-nowrap"
                >
                  About Me
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-[#8A8A8A]">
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
                <p className="text-xs text-[#8A8A8A] max-w-md">
                  Resume link will be published here soon.
                </p>
              )}
            </motion.div>

            {/* Right Monochrome Architectural Visual Column */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE_EXPO, delay: 0.1 }}
              className="lg:col-span-5 relative flex justify-center lg:justify-end"
            >
              <div className="relative w-full max-w-[400px]">
                <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden border border-white/12 bg-[#0D0D0D] shadow-[0_32px_90px_rgba(0,0,0,0.85)] group">
                  <img
                    src={resolveAssetUrl(HERO_VISUAL_URL)}
                    alt="Minimalist monochrome architectural sculpture"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover grayscale contrast-[1.15] brightness-90 transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:grayscale-0 group-hover:brightness-100"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none"
                  />
                </div>

                {/* Overlapping Rotating Monochrome Stamp */}
                <div className="hidden sm:block absolute -left-10 bottom-10">
                  <RotatingBadge to="/projects" label="View Work" size="sm" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Signature Gleamy Crossing White & Charcoal Ribbons with Orange Dots */}
      <div className="relative py-12 sm:py-16 overflow-hidden select-none bg-black">
        <div className="marquee-wrapper relative z-10 -rotate-[2deg] scale-[1.05] bg-white text-black py-4 shadow-[0_18px_48px_rgba(0,0,0,0.65)]">
          <div className="flex w-max animate-marquee items-center gap-9">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((label, idx) => (
              <span
                key={`primary-${idx}`}
                className="font-display text-sm sm:text-base font-bold uppercase tracking-[0.2em] inline-flex items-center gap-9 whitespace-nowrap"
              >
                <span>{label}</span>
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#FF5B22]" />
              </span>
            ))}
          </div>
        </div>
        <div className="marquee-wrapper relative -mt-3 rotate-[1.4deg] scale-[1.05] border-y border-white/10 bg-[#141414] text-white py-4">
          <div className="flex w-max animate-marquee-reverse items-center gap-9">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((label, idx) => (
              <span
                key={`secondary-${idx}`}
                className="font-display text-sm sm:text-base font-medium uppercase tracking-[0.2em] inline-flex items-center gap-9 whitespace-nowrap text-white/85"
              >
                <span>{label}</span>
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#FF5B22]" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 01. About / Philosophy Band with Faint Monogram Watermark */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: EASE_EXPO }}
        className="relative max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24 space-y-12 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -top-10 left-1/2 -translate-x-1/2 font-display text-[22rem] sm:text-[30rem] font-bold leading-none text-white/[0.025]"
        >
          h
        </div>
        <div className="relative flex items-center justify-between text-xs font-mono uppercase tracking-[0.14em] text-[#8A8A8A] border-b border-white/[0.08] pb-4">
          <span>01. About</span>
          <span>AI &amp; Data Science</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.12] tracking-tight text-[#FFFFFF] text-balance">
              Turning{' '}
              <span className="font-editorial text-[#E5E5E5] font-normal">intelligent ideas</span>{' '}
              into practical systems and meaningful software.
            </h2>
            <p className="text-base text-[#8A8A8A] leading-relaxed max-w-[64ch]">
              {profile.aboutIntro}
            </p>
          </div>

          <div className="lg:col-span-5 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {[
              {
                index: '01',
                title: 'Research to Implementation',
                copy: 'Connecting language model concepts and data science fundamentals to working applications.',
              },
              {
                index: '02',
                title: 'Craft in Every Layer',
                copy: 'Focused on clean interfaces, readable architecture, and maintainable TypeScript code.',
              },
              {
                index: '03',
                title: 'Continuous Learning',
                copy: 'Every published project documents real problem-solving steps, trade-offs, and progress.',
              },
            ].map((item) => (
              <div key={item.index} className="py-5 flex items-start gap-5">
                <span className="font-mono text-xs text-[#E5E5E5] tabular-nums pt-1">
                  {item.index}
                </span>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-semibold text-[#FFFFFF]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#8A8A8A] leading-relaxed">{item.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 pt-2">
          <Link
            to="/about"
            className="inline-flex items-center gap-2 pl-5 pr-2.5 py-2 rounded-full text-sm font-semibold text-black bg-white hover:bg-[#E5E5E5] transition-colors"
          >
            <span>Read Full Story</span>
            <span className="w-6 h-6 rounded-full bg-[#000000]/15 flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
          <Link
            to="/journey"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8A8A8A] hover:text-[#FFFFFF] transition-colors"
          >
            <span>Journey &amp; Milestones</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.section>

      {/* 02. Numbered Accordion Skills Index */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7, ease: EASE_EXPO }}
        className="border-y border-white/[0.06] bg-[#060606]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24 space-y-12">
          <div className="flex items-center justify-between text-xs font-mono text-[#8A8A8A] border-b border-white/[0.08] pb-4">
            <span>02. Skills &amp; Disciplines</span>
            <span>{skillsByCategory.length} Categories</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <h2 className="lg:col-span-7 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#FFFFFF] leading-[1.08] text-balance">
              Core focus across{' '}
              <span className="font-editorial text-[#E5E5E5] font-normal">AI &amp; engineering</span>
              — organized cleanly.
            </h2>
            <div className="lg:col-span-5 lg:text-right space-y-2">
              <p className="text-sm text-[#8A8A8A]">
                Expand any discipline below to explore the tools, frameworks, and topics I work with.
              </p>
              <Link
                to="/skills"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#E5E5E5] hover:text-[#FF5B22] transition-colors"
              >
                <span>Open full skills index</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {skillsByCategory.map(({ category, items }, idx) => {
              const isOpen = openCategory === category;
              return (
                <div key={category}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenCategory(isOpen ? null : category)}
                    className="w-full py-6 sm:py-7 flex items-center justify-between gap-6 text-left group cursor-pointer"
                  >
                    <div className="flex items-baseline gap-6 sm:gap-10 min-w-0">
                      <span className="font-mono text-xs text-[#8A8A8A] tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#FFFFFF] group-hover:text-[#E5E5E5] transition-colors truncate">
                        {category}
                      </span>
                    </div>
                    <span
                      className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isOpen
                          ? 'border-white bg-white text-black'
                          : 'border-white/15 text-[#8A8A8A] group-hover:border-white/50 group-hover:text-white'
                      }`}
                    >
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.25, ease: EASE_EXPO }}
                        className="pb-7 pl-10 sm:pl-16 pr-4"
                      >
                        {items.length > 0 ? (
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm sm:text-base text-[#D4D4D4]">
                            {items.map((skill, sIdx) => (
                              <span key={skill.id} className="inline-flex items-center gap-3">
                                <span>{skill.name}</span>
                                {sIdx < items.length - 1 && (
                                  <span aria-hidden="true" className="text-[#FF5B22]/60">
                                    ·
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-[#8A8A8A]">
                            Skills for this category will be published soon.
                          </p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* 03. Selected Work Showcase */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.7, ease: EASE_EXPO }}
        className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-24 space-y-12"
      >
        <div className="flex items-center justify-between text-xs font-mono text-[#8A8A8A] border-b border-white/[0.08] pb-4">
          <span>03. Selected Work</span>
          <span>Published Showcase</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3">
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#FFFFFF] leading-[1.06]">
              Work that{' '}
              <span className="font-editorial text-[#E5E5E5] font-normal">moves</span> ideas
              forward.
            </h2>
            <p className="text-sm sm:text-base text-[#8A8A8A] max-w-xl">
              Hover any project to reveal full color, or open the case study for architecture and details.
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 pl-5 pr-2.5 py-2 rounded-full text-sm font-semibold text-black bg-white hover:bg-[#E5E5E5] transition-colors whitespace-nowrap shrink-0"
          >
            <span>All Projects</span>
            <span className="w-6 h-6 rounded-full bg-[#000000]/15 flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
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
          <EmptyState title="Projects temporarily unavailable" description={loadError} />
        ) : primaryFeatured ? (
          <div className="space-y-8">
            {/* Spotlight Featured Card */}
            <Link
              to={`/projects/${primaryFeatured.slug}`}
              className="group relative block rounded-3xl overflow-hidden border border-white/10 hover:border-[#FF5B22]/45 transition-colors duration-300 bg-[#0E0E0E]"
            >
              {/* Browser Window Chrome Header */}
              <div className="flex items-center gap-2.5 px-4 py-2.5 bg-[#0B0B0B] border-b border-white/[0.07]">
                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5B22]/85" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E5E5E5]/55" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                </div>
                <div className="flex-1 min-w-0 px-3 py-1 rounded bg-[#060606] border border-white/[0.06] text-[11px] font-mono text-[#8A8A8A] truncate">
                  {safeExternalHref(primaryFeatured.liveDemoUrl)
                    ? safeExternalHref(primaryFeatured.liveDemoUrl)
                    : `portfolio.local/projects/${primaryFeatured.slug}`}
                </div>
                <button
                  type="button"
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setPreviewProject(primaryFeatured);
                  }}
                  aria-label={`Preview ${primaryFeatured.title}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-[11px] font-medium text-[#D4D4D4] hover:text-[#000000] hover:bg-[#FF5B22] border border-white/10 hover:border-[#FF5B22] transition-colors shrink-0 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7">
                  <ProjectArtwork
                    src={primaryFeatured.thumbnail}
                    title={primaryFeatured.title}
                    category={primaryFeatured.category}
                    slug={primaryFeatured.slug}
                    aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[400px]"
                    duotone
                  />
                </div>
                <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between gap-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs font-mono text-[#8A8A8A]">
                      <span className="tabular-nums">01 / {String(featuredProjects.length).padStart(2, '0')}</span>
                      <span className="text-[#E5E5E5]">{primaryFeatured.category}</span>
                    </div>
                    <h3 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#FFFFFF] group-hover:text-[#E5E5E5] transition-colors">
                      {primaryFeatured.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#8A8A8A] leading-relaxed">
                      {primaryFeatured.shortDescription}
                    </p>
                  </div>
                  <div className="space-y-4">
                    {primaryFeatured.technologies.length > 0 && (
                      <p className="text-xs text-[#8A8A8A] border-t border-white/[0.08] pt-4">
                        {primaryFeatured.technologies.slice(0, 6).join(' · ')}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-[#E5E5E5] group-hover:text-[#FF5B22] transition-colors">
                        <span>Explore case study</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>

            {secondaryFeatured.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {secondaryFeatured.map((project, idx) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    index={idx + 1}
                    onPreview={setPreviewProject}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            title="Project case studies coming soon"
            description="Published projects and live previews will appear here as soon as they are released."
            action={
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-full bg-white text-black hover:bg-[#E5E5E5] transition-colors"
              >
                <span>Projects Gallery</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
        )}
      </motion.section>

      {/* 04. Signature Rotating Contact CTA */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: EASE_EXPO }}
        className="border-t border-white/[0.08]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 sm:py-28 flex flex-col md:flex-row items-start md:items-center justify-between gap-10">
          <div className="space-y-4 max-w-2xl">
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#8A8A8A]">
              Have a project or idea in mind?
            </p>
            <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.03em] leading-[1.04] text-[#FFFFFF]">
              Let&apos;s make it{' '}
              <span className="font-editorial text-[#E5E5E5] font-normal">
                unforgettable.
              </span>
            </h2>
            {profile.contactEmail && (
              <a
                href={`mailto:${profile.contactEmail}`}
                className="inline-flex items-center gap-2 text-sm text-[#8A8A8A] hover:text-[#FF5B22] transition-colors pt-1"
              >
                <span>{profile.contactEmail}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <RotatingBadge to="/contact" label="Get in Touch" size="md" />
        </div>
      </motion.section>

      <ProjectPreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </div>
  );
}
