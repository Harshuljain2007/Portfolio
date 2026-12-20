import { ArrowUpRight, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProjectArtwork } from '@/src/components/common/ProjectArtwork';
import { safeExternalHref } from '@/src/lib/validation';
import type { Project } from '@/src/types/portfolio';

function getMiniAddressLabel(project: Project): string {
  const demoHref = safeExternalHref(project.liveDemoUrl);
  if (demoHref) {
    try {
      return new URL(demoHref).hostname;
    } catch {
      return project.slug;
    }
  }
  return `/${project.slug}`;
}

export function ProjectCard({
  project,
  index,
  onPreview,
}: {
  project: Project;
  index?: number;
  onPreview?: (project: Project) => void;
}) {
  const techPreview = project.technologies.slice(0, 4);
  const hasLiveDemo = Boolean(safeExternalHref(project.liveDemoUrl));
  const addressLabel = getMiniAddressLabel(project);

  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group portfolio-surface rounded-2xl overflow-hidden flex flex-col transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#FF4D2D]/45 hover:-translate-y-1"
    >
      {/* Mini Browser Window Preview Header */}
      <div className="flex items-center gap-2 px-3.5 py-2.5 bg-[#0D0B0B] border-b border-white/[0.07]">
        <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
          <span className="w-2 h-2 rounded-full bg-[#FF4D2D]/80" />
          <span className="w-2 h-2 rounded-full bg-[#F2B49A]/50" />
          <span className="w-2 h-2 rounded-full bg-white/20" />
        </div>

        <div className="flex-1 min-w-0 flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#060606] border border-white/[0.06] text-[10px] font-mono text-[#9B9590]">
          {hasLiveDemo && (
            <span
              className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"
              aria-hidden="true"
            />
          )}
          <span className="truncate">{addressLabel}</span>
        </div>

        {onPreview && (
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onPreview(project);
            }}
            aria-label={`Preview ${project.title}`}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium text-[#D7D2CC] hover:text-[#050505] hover:bg-[#FF4D2D] border border-white/10 hover:border-[#FF4D2D] transition-colors shrink-0 cursor-pointer"
          >
            <Eye className="w-3 h-3" />
            <span>Preview</span>
          </button>
        )}
      </div>

      <div className="relative">
        <ProjectArtwork
          src={project.thumbnail}
          title={project.title}
          category={project.category}
          slug={project.slug}
          aspectClass="aspect-[4/3]"
          duotone
        />
        {typeof index === 'number' && (
          <span className="absolute top-3 left-3 font-mono text-xs text-[#F5F3EF]/85 tabular-nums">
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-xs text-[#9B9590]">
          <span>{project.category}</span>
          <span aria-hidden="true">·</span>
          <span>{project.status}</span>
          {project.featured && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#F2B49A]">Featured</span>
            </>
          )}
        </div>

        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-semibold text-[#F5F3EF] tracking-tight group-hover:text-[#F2B49A] transition-colors">
            {project.title}
          </h3>
          <span className="w-8 h-8 rounded-full border border-white/10 group-hover:border-[#FF4D2D] group-hover:bg-[#FF4D2D] text-[#9B9590] group-hover:text-[#050505] flex items-center justify-center shrink-0 transition-all duration-300">
            <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>

        <p className="text-sm text-[#9B9590] leading-relaxed line-clamp-2 flex-1">
          {project.shortDescription}
        </p>

        {techPreview.length > 0 && (
          <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9B9590]">
            {techPreview.map((tech, idx) => (
              <span key={`${project.id}-${tech}`} className="inline-flex items-center gap-2">
                <span>{tech}</span>
                {idx < techPreview.length - 1 && (
                  <span aria-hidden="true" className="text-white/20">
                    /
                  </span>
                )}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
