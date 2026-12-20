import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { EmptyState } from '@/src/components/common/EmptyState';
import { LoadingState } from '@/src/components/common/LoadingState';
import { ProjectCard } from '@/src/components/projects/ProjectCard';
import { ProjectPreviewModal } from '@/src/components/projects/ProjectPreviewModal';
import { PROJECT_CATEGORIES } from '@/src/lib/constants';
import { getPublishedProjects } from '@/src/lib/firestore';
import type { Project, ProjectCategory } from '@/src/types/portfolio';

export function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | ProjectCategory>('All');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [previewProject, setPreviewProject] = useState<Project | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    getPublishedProjects()
      .then((data) => {
        if (!active) return;
        setProjects(data);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load published projects right now. Please try again shortly.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      if (activeCategory !== 'All' && project.category !== activeCategory) {
        return false;
      }
      if (featuredOnly && !project.featured) {
        return false;
      }
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.shortDescription.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.status.toLowerCase().includes(q) ||
        project.technologies.some((tech) => tech.toLowerCase().includes(q))
      );
    });
  }, [projects, searchQuery, activeCategory, featuredOnly]);

  const clearFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setFeaturedOnly(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-12">
      <div className="space-y-4 max-w-2xl">
        <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#F2B49A]">
          Selected Archive
        </p>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F5F3EF]">
          Projects <span className="font-editorial text-[#F2B49A] font-normal">&amp; builds</span>
        </h1>
        <p className="text-base text-[#9B9590] leading-relaxed">
          AI systems, data experiments, automation tools, and full-stack software applications. Only
          verified, published case studies appear publicly.
        </p>
      </div>

      {/* Controls: Search & Category Filters */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#9B9590] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects, categories, or technologies..."
              aria-label="Search projects"
              className="w-full pl-11 pr-10 py-2.5 text-sm rounded-full bg-[#0C0B0B] border border-white/10 text-[#F5F3EF] placeholder:text-[#9B9590]/70 focus:border-[#FF4D2D] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9B9590] hover:text-[#F5F3EF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setFeaturedOnly((prev) => !prev)}
              aria-pressed={featuredOnly}
              className={`px-4 py-2 text-xs font-medium rounded-full border transition-colors whitespace-nowrap cursor-pointer ${
                featuredOnly
                  ? 'bg-[#FF4D2D]/20 border-[#FF4D2D]/60 text-[#F5F3EF]'
                  : 'bg-[#0C0B0B] border-white/10 text-[#9B9590] hover:text-[#F5F3EF] hover:border-white/25'
              }`}
            >
              Featured only
            </button>
            <span className="font-mono text-xs text-[#9B9590] tabular-nums whitespace-nowrap">
              {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
            </span>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-5"
        >
          {(['All', ...PROJECT_CATEGORIES] as const).map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#FF4D2D] text-[#050505] font-semibold'
                    : 'bg-[#0C0B0B] text-[#9B9590] hover:text-[#F5F3EF] hover:bg-white/[0.06] border border-white/[0.06]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <LoadingState label="Loading published projects..." />
      ) : error ? (
        <EmptyState title="Could not load projects" description={error} />
      ) : filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={idx}
              onPreview={setPreviewProject}
            />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          title="No published projects yet"
          description="Project documentation is currently in draft inside the private admin workspace. Once published by the portfolio owner, projects will appear here automatically."
        />
      ) : (
        <EmptyState
          title="No matching projects"
          description="Try broadening your search terms or switching back to all categories."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="px-5 py-2.5 text-sm font-semibold rounded-full bg-[#FF4D2D] text-[#050505] hover:bg-[#FF6447] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          }
        />
      )}

      <ProjectPreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </div>
  );
}
