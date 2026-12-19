import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProjectArtwork } from '@/src/components/common/ProjectArtwork';
import type { Project } from '@/src/types/portfolio';

export function ProjectCard({ project }: { project: Project }) {
  const techPreview = project.technologies.slice(0, 4);

  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group portfolio-surface rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:border-[#8B5CF6]/40 hover:-translate-y-0.5"
    >
      <ProjectArtwork
        src={project.thumbnail}
        title={project.title}
        category={project.category}
        slug={project.slug}
        aspectClass="aspect-[4/3]"
      />

      <div className="p-6 flex-1 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-xs text-[#A1A1B5]">
          <span>{project.category}</span>
          <span aria-hidden="true">·</span>
          <span>{project.status}</span>
          {project.featured && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#C4B5FD]">Featured</span>
            </>
          )}
        </div>

        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-semibold text-white tracking-tight group-hover:text-[#DDD6FE] transition-colors">
            {project.title}
          </h3>
          <ArrowUpRight className="w-4 h-4 text-[#A1A1B5] group-hover:text-white shrink-0 mt-1 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>

        <p className="text-sm text-[#A1A1B5] leading-relaxed line-clamp-2 flex-1">
          {project.shortDescription}
        </p>

        {techPreview.length > 0 && (
          <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A1A1B5]">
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
