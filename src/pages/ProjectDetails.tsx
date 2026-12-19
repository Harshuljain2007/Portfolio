import { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, Github, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '@/src/components/common/EmptyState';
import { LoadingState } from '@/src/components/common/LoadingState';
import { ProjectArtwork } from '@/src/components/common/ProjectArtwork';
import { getPublishedProjectBySlug } from '@/src/lib/firestore';
import { formatTimestamp, resolveAssetUrl, safeExternalHref } from '@/src/lib/validation';
import type { Project } from '@/src/types/portfolio';

export function ProjectDetails() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      setProject(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    getPublishedProjectBySlug(slug)
      .then((data) => {
        if (!active) return;
        setProject(data);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to retrieve this project right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!lightboxImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxImage]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-16">
        <LoadingState label="Loading project details..." />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-20 space-y-6">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-sm text-[#A1A1B5] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>
        <EmptyState
          title={error ? 'Project unavailable' : 'Project not found'}
          description={
            error ||
            'This project may still be an unpublished draft or the URL may have changed.'
          }
          action={
            <Link
              to="/projects"
              className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] text-white hover:bg-[#7C3AED] transition-colors"
            >
              Browse Published Projects
            </Link>
          }
        />
      </div>
    );
  }

  const githubHref = safeExternalHref(project.githubUrl);
  const demoHref = safeExternalHref(project.liveDemoUrl);
  const updatedLabel = formatTimestamp(project.updatedAt);

  return (
    <article className="max-w-4xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-14">
      <div className="space-y-6">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-sm text-[#A1A1B5] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A1A1B5]">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.status}</span>
            {project.featured && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#C4B5FD]">Featured</span>
              </>
            )}
            {updatedLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Updated {updatedLabel}</span>
              </>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-white text-balance">
            {project.title}
          </h1>

          <p className="text-base sm:text-lg text-[#A1A1B5] leading-relaxed max-w-[65ch]">
            {project.shortDescription}
          </p>
        </div>

        {(githubHref || demoHref) && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {demoHref && (
              <a
                href={demoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] text-white hover:bg-[#7C3AED] transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Live Demonstration</span>
              </a>
            )}
            {githubHref && (
              <a
                href={githubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg border border-white/15 bg-white/[0.03] text-white hover:border-[#8B5CF6]/40 transition-colors"
              >
                <Github className="w-4 h-4" />
                <span>GitHub Repository</span>
              </a>
            )}
          </div>
        )}
      </div>

      {/* Hero Artwork */}
      <div className="rounded-2xl overflow-hidden portfolio-surface">
        <ProjectArtwork
          src={project.thumbnail}
          title={project.title}
          category={project.category}
          slug={project.slug}
          aspectClass="aspect-[16/9]"
        />
      </div>

      {/* Conditional Content Sections — hide unavailable fields instead of inventing them */}
      <div className="space-y-12">
        {project.fullDescription && (
          <DetailSection title="Project Overview">
            <p className="text-base text-[#D4D4E4] leading-relaxed whitespace-pre-line">
              {project.fullDescription}
            </p>
          </DetailSection>
        )}

        {project.problemStatement && (
          <DetailSection title="Problem Statement">
            <p className="text-base text-[#D4D4E4] leading-relaxed whitespace-pre-line">
              {project.problemStatement}
            </p>
          </DetailSection>
        )}

        {project.solution && (
          <DetailSection title="Solution">
            <p className="text-base text-[#D4D4E4] leading-relaxed whitespace-pre-line">
              {project.solution}
            </p>
          </DetailSection>
        )}

        {project.objectives.length > 0 && (
          <DetailSection title="Objectives">
            <ul className="space-y-2.5 list-disc pl-5 text-base text-[#D4D4E4] leading-relaxed">
              {project.objectives.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </DetailSection>
        )}

        {project.features.length > 0 && (
          <DetailSection title="Features">
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#D4D4E4]">
              {project.features.map((item, idx) => (
                <li
                  key={idx}
                  className="portfolio-surface-subtle rounded-xl px-4 py-3 leading-relaxed"
                >
                  {item}
                </li>
              ))}
            </ul>
          </DetailSection>
        )}

        {project.architecture && (
          <DetailSection title="Architecture">
            <p className="text-base text-[#D4D4E4] leading-relaxed whitespace-pre-line">
              {project.architecture}
            </p>
          </DetailSection>
        )}

        {project.technologies.length > 0 && (
          <DetailSection title="Technology Stack">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#D4D4E4]">
              {project.technologies.map((tech, idx) => (
                <span key={`${tech}-${idx}`} className="inline-flex items-center gap-3">
                  <span>{tech}</span>
                  {idx < project.technologies.length - 1 && (
                    <span aria-hidden="true" className="text-white/25">
                      /
                    </span>
                  )}
                </span>
              ))}
            </div>
          </DetailSection>
        )}

        {project.gallery.length > 0 && (
          <DetailSection title="Screenshots">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {project.gallery.map((imgUrl, idx) => {
                const safeSrc = imgUrl.startsWith('/src/assets/')
                  ? resolveAssetUrl(imgUrl)
                  : safeExternalHref(imgUrl);
                if (!safeSrc) return null;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightboxImage(safeSrc)}
                    className="group relative rounded-xl overflow-hidden portfolio-surface aspect-[4/3] cursor-pointer text-left"
                  >
                    <img
                      src={safeSrc}
                      alt={`${project.title} screenshot ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>
                );
              })}
            </div>
          </DetailSection>
        )}

        {project.challenges && (
          <DetailSection title="Challenges">
            <p className="text-base text-[#D4D4E4] leading-relaxed whitespace-pre-line">
              {project.challenges}
            </p>
          </DetailSection>
        )}

        {project.futureImprovements && (
          <DetailSection title="Future Improvements">
            <p className="text-base text-[#D4D4E4] leading-relaxed whitespace-pre-line">
              {project.futureImprovements}
            </p>
          </DetailSection>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Close image preview"
            className="absolute top-5 right-5 w-10 h-10 rounded-lg bg-white/10 text-white hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxImage}
            alt="Project screenshot preview"
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[85vh] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </article>
  );
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="pt-8 border-t border-white/[0.08] space-y-4">
      <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-white">
        {title}
      </h2>
      {children}
    </section>
  );
}
