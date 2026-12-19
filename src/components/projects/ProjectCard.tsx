import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProjectArtwork } from '@/src/components/common/ProjectArtwork';
import type { Project } from '@/src/types/portfolio';

export function ProjectCard({ project, index }: { project: Project; index?: number }) {
  const techPreview = project.technologies.slice(0, 4);

  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group portfolio-surface rounded-2xl overflow-hidden flex flex-col transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#FF4D2D]/45 hover:-translate-y-1"
    >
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
          <span className="absolute top-4 left-4 font-mono text-xs text-[#F5F3EF]/85 tabular-nums">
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
