import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Globe,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  Monitor,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProjectArtwork } from '@/src/components/common/ProjectArtwork';
import { resolveAssetUrl, safeExternalHref } from '@/src/lib/validation';
import type { Project } from '@/src/types/portfolio';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';
export type PreviewMode = 'live' | 'overview';

function formatAddressLabel(project: Project, demoHref: string | null): string {
  if (demoHref) {
    try {
      const parsed = new URL(demoHref);
      return `${parsed.hostname}${parsed.pathname === '/' ? '' : parsed.pathname}`;
    } catch {
      return demoHref;
    }
  }
  return `portfolio.local/projects/${project.slug}`;
}

export function buildProjectSlides(project: Project): string[] {
  const seen = new Set<string>();
  const slides: string[] = [];

  const push = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const src =
      trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')
        ? resolveAssetUrl(trimmed)
        : safeExternalHref(trimmed);
    if (!src || seen.has(src)) return;
    seen.add(src);
    slides.push(src);
  };

  if (project.thumbnail) push(project.thumbnail);
  for (const img of project.gallery ?? []) {
    push(img);
  }
  return slides;
}

const VIEWPORT_WIDTH_CLASS: Record<PreviewViewport, string> = {
  desktop: 'w-full',
  tablet: 'w-full max-w-[768px]',
  mobile: 'w-full max-w-[390px]',
};

interface ProjectPreviewFrameProps {
  project: Project;
  defaultMode?: PreviewMode;
  compact?: boolean;
  onExpand?: () => void;
  onClose?: () => void;
}

/**
 * Reusable browser-style preview window for any project.
 * Supports toggling between a live sandboxed iframe (when liveDemoUrl exists)
 * and a rich dark visual overview / screenshot gallery.
 */
export function ProjectPreviewFrame({
  project,
  defaultMode,
  compact = false,
  onExpand,
  onClose,
}: ProjectPreviewFrameProps) {
  const demoHref = safeExternalHref(project.liveDemoUrl);
  const githubHref = safeExternalHref(project.githubUrl);
  const slides = useMemo(() => buildProjectSlides(project), [project]);

  const initialMode: PreviewMode =
    defaultMode === 'live' && demoHref ? 'live' : demoHref && defaultMode === undefined ? 'live' : 'overview';

  const [mode, setMode] = useState<PreviewMode>(initialMode);
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [slideIndex, setSlideIndex] = useState(0);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    setMode(
      defaultMode === 'live' && demoHref
        ? 'live'
        : demoHref && defaultMode === undefined
          ? 'live'
          : 'overview'
    );
    setViewport('desktop');
    setSlideIndex(0);
    setIframeLoaded(false);
  }, [project.id, demoHref, defaultMode]);

  useEffect(() => {
    if (mode !== 'overview' || slides.length <= 1) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setSlideIndex((prev) => (prev + 1) % slides.length);
      } else if (e.key === 'ArrowLeft') {
        setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, slides.length]);

  const addressLabel = formatAddressLabel(project, mode === 'live' ? demoHref : null);
  const activeSlide = slides[slideIndex] ?? null;

  return (
    <div className="rounded-3xl overflow-hidden border border-white/15 bg-[#060606] shadow-[0_28px_80px_rgba(0,0,0,0.65)] flex flex-col">
      {/* Browser Chrome Header */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 bg-[#101010] border-b border-white/[0.08]">
        {/* Window dots */}
        <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5B22]/85" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#E5E5E5]/60" />
          <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
        </div>

        {/* Mode toggle when Live Demo URL exists */}
        {demoHref && (
          <div className="flex items-center gap-1 rounded-lg bg-[#070606] border border-white/[0.08] p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setIframeLoaded(false);
                setMode('live');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'live'
                  ? 'bg-[#FF5B22] text-[#000000] font-semibold'
                  : 'text-[#8A8A8A] hover:text-[#FFFFFF]'
              }`}
            >
              <Globe className="w-3 h-3" />
              <span>Live</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('overview')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'overview'
                  ? 'bg-[#FF5B22] text-[#000000] font-semibold'
                  : 'text-[#8A8A8A] hover:text-[#FFFFFF]'
              }`}
            >
              <ImageIcon className="w-3 h-3" />
              <span>Preview</span>
            </button>
          </div>
        )}

        {/* Address Bar */}
        <div className="flex-1 min-w-[140px] flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#070606] border border-white/[0.07] text-[11px] font-mono text-[#8A8A8A] overflow-hidden">
          <span className="truncate">{addressLabel}</span>
        </div>

        {/* Responsive Viewport Controls (visible in Live mode on larger screens) */}
        {mode === 'live' && demoHref && (
          <div className="hidden md:flex items-center gap-0.5 rounded-lg bg-[#070606] border border-white/[0.08] p-0.5 shrink-0">
            {(
              [
                { id: 'desktop', Icon: Monitor, label: 'Desktop preview' },
                { id: 'tablet', Icon: Tablet, label: 'Tablet preview' },
                { id: 'mobile', Icon: Smartphone, label: 'Mobile preview' },
              ] as const
            ).map(({ id, Icon, label }) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-pressed={viewport === id}
                onClick={() => setViewport(id)}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewport === id
                    ? 'bg-white/15 text-[#FFFFFF]'
                    : 'text-[#8A8A8A] hover:text-[#FFFFFF]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
        )}

        {/* Utility Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {demoHref && (
            <a
              href={demoHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open live site in new tab"
              title="Open live site"
              className="p-1.5 rounded-lg text-[#8A8A8A] hover:text-[#FFFFFF] hover:bg-white/[0.06] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {onExpand && (
            <button
              type="button"
              onClick={onExpand}
              aria-label="Expand preview window"
              title="Expand preview"
              className="p-1.5 rounded-lg text-[#8A8A8A] hover:text-[#FFFFFF] hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview window"
              className="p-1.5 rounded-lg text-[#8A8A8A] hover:text-[#FFFFFF] hover:bg-white/[0.08] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Preview Body */}
      {mode === 'live' && demoHref ? (
        <div className="flex flex-col bg-[#060606]">
          <div
            className={`relative mx-auto transition-all duration-300 ${VIEWPORT_WIDTH_CLASS[viewport]} ${
              compact ? 'h-[480px] sm:h-[560px]' : 'h-[60vh] sm:h-[68vh]'
            }`}
          >
            {!iframeLoaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#080808] text-[#8A8A8A] z-10 pointer-events-none">
                <Loader2 className="w-5 h-5 animate-spin text-[#FF5B22]" />
                <p className="text-xs">Loading live preview...</p>
              </div>
            )}
            <iframe
              key={`${project.id}-${demoHref}`}
              src={demoHref}
              title={`${project.title} live preview`}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              referrerPolicy="no-referrer"
              onLoad={() => setIframeLoaded(true)}
              className={`w-full h-full border-0 bg-white block ${
                viewport !== 'desktop' ? 'border-x border-white/10' : ''
              }`}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-white/[0.08] bg-[#0A0A0A] text-[11px] text-[#8A8A8A]">
            <span>
              Some external sites block embedding. Switch to Preview or open it directly if blank.
            </span>
            <a
              href={demoHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#E5E5E5] hover:text-[#FF5B22] transition-colors whitespace-nowrap"
            >
              <span>Open Live Site</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      ) : compact ? (
        <div className="relative bg-[#070606]">
          {activeSlide ? (
            <div className="relative aspect-[16/9] overflow-hidden bg-[#070606]">
              <img
                src={activeSlide}
                alt={`${project.title} preview ${slideIndex + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <ProjectArtwork
              src={project.thumbnail}
              title={project.title}
              category={project.category}
              slug={project.slug}
              aspectClass="aspect-[16/9]"
              duotone={false}
            />
          )}

          {slides.length > 1 && (
            <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex items-center justify-between pointer-events-none">
              <button
                type="button"
                aria-label="Previous preview image"
                onClick={() => setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)}
                className="pointer-events-auto w-9 h-9 rounded-full bg-black/70 border border-white/15 text-[#FFFFFF] hover:bg-[#FF5B22] hover:text-[#000000] hover:border-[#FF5B22] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next preview image"
                onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
                className="pointer-events-auto w-9 h-9 rounded-full bg-black/70 border border-white/15 text-[#FFFFFF] hover:bg-[#FF5B22] hover:text-[#000000] hover:border-[#FF5B22] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {slides.length > 1 && (
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/[0.08] bg-[#0A0A0A]">
              <span className="text-[11px] font-mono text-[#8A8A8A] tabular-nums">
                {String(slideIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-1.5">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`View screenshot ${idx + 1}`}
                    onClick={() => setSlideIndex(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === slideIndex ? 'w-5 bg-[#FF5B22]' : 'w-1.5 bg-white/25 hover:bg-white/50'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 max-h-[74vh] overflow-y-auto">
          {/* Left Visual / Screenshot Stage */}
          <div className="lg:col-span-7 bg-[#070606] border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#070606]">
              {activeSlide ? (
                <img
                  src={activeSlide}
                  alt={`${project.title} preview ${slideIndex + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <ProjectArtwork
                  src={project.thumbnail}
                  title={project.title}
                  category={project.category}
                  slug={project.slug}
                  aspectClass="aspect-[16/10]"
                  duotone={false}
                />
              )}

              {slides.length > 1 && (
                <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex items-center justify-between pointer-events-none">
                  <button
                    type="button"
                    aria-label="Previous preview image"
                    onClick={() =>
                      setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
                    }
                    className="pointer-events-auto w-9 h-9 rounded-full bg-black/75 border border-white/15 text-[#FFFFFF] hover:bg-[#FF5B22] hover:text-[#000000] hover:border-[#FF5B22] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next preview image"
                    onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
                    className="pointer-events-auto w-9 h-9 rounded-full bg-black/75 border border-white/15 text-[#FFFFFF] hover:bg-[#FF5B22] hover:text-[#000000] hover:border-[#FF5B22] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {slides.length > 1 && (
              <div className="flex items-center gap-2 p-3 overflow-x-auto border-t border-white/[0.06] bg-[#0A0A0A]">
                {slides.map((src, idx) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    className={`relative w-16 h-11 rounded-lg overflow-hidden shrink-0 border transition-colors cursor-pointer ${
                      idx === slideIndex
                        ? 'border-[#FF5B22]'
                        : 'border-white/10 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={src}
                      alt={`Thumbnail ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Summary & Actions Column */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-[#8A8A8A]">
                <span className="text-[#E5E5E5]">{project.category}</span>
                <span aria-hidden="true">·</span>
                <span>{project.status}</span>
                {project.featured && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#FF5B22]">Featured</span>
                  </>
                )}
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#FFFFFF]">
                {project.title}
              </h2>

              <p className="text-sm text-[#D4D4D4] leading-relaxed">
                {project.fullDescription
                  ? project.fullDescription.slice(0, 420) +
                    (project.fullDescription.length > 420 ? '…' : '')
                  : project.shortDescription}
              </p>

              {project.features.length > 0 && (
                <div className="space-y-2 pt-1">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#8A8A8A]">
                    Highlights
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#D4D4D4] list-disc pl-4">
                    {project.features.slice(0, 4).map((feat, idx) => (
                      <li key={idx}>{feat}</li>
                    ))}
                  </ul>
                </div>
              )}

              {project.technologies.length > 0 && (
                <p className="text-xs text-[#8A8A8A] border-t border-white/[0.08] pt-3 leading-relaxed">
                  {project.technologies.slice(0, 10).join(' · ')}
                </p>
              )}
            </div>

            <div className="space-y-2.5 pt-2">
              <Link
                to={`/projects/${project.slug}`}
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[#FF5B22] text-[#000000] hover:bg-[#FF7240] transition-colors"
              >
                <span>Open Full Case Study</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {(demoHref || githubHref) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {demoHref && (
                    <a
                      href={demoHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-white/15 text-[#FFFFFF] hover:border-[#FF5B22]/50 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Live Demo</span>
                    </a>
                  )}
                  {githubHref && (
                    <a
                      href={githubHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-white/15 text-[#FFFFFF] hover:border-[#FF5B22]/50 transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface ProjectPreviewModalProps {
  project: Project | null;
  onClose: () => void;
  defaultMode?: PreviewMode;
}

export function ProjectPreviewModal({
  project,
  onClose,
  defaultMode,
}: ProjectPreviewModalProps) {
  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} preview window`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-6xl my-auto"
          >
            <ProjectPreviewFrame
              project={project}
              defaultMode={defaultMode}
              onClose={onClose}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
