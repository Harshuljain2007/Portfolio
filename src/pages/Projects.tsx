import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { EmptyState } from '@/src/components/common/EmptyState';
import { LoadingState } from '@/src/components/common/LoadingState';
import { ProjectCard } from '@/src/components/projects/ProjectCard';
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
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-12">
      <div className="space-y-4 max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white">
          Projects
        </h1>
        <p className="text-base text-[#A1A1B5] leading-relaxed">
          AI systems, data experiments, automation tools, and full-stack software applications. Only
          verified, published case studies appear publicly.
        </p>
      </div>

      {/* Controls: Search & Category Filters */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#A1A1B5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects, categories, or technologies..."
              aria-label="Search projects"
              className="w-full pl-10 pr-10 py-2.5 text-sm rounded-lg bg-[#10101C] border border-white/10 text-white placeholder:text-[#A1A1B5]/70 focus:border-[#8B5CF6] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1B5] hover:text-white cursor-pointer"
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
              className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                featuredOnly
                  ? 'bg-[#8B5CF6]/20 border-[#8B5CF6]/50 text-white'
                  : 'bg-[#10101C] border-white/10 text-[#A1A1B5] hover:text-white hover:border-white/20'
              }`}
            >
              Featured only
            </button>
            <span className="text-xs text-[#A1A1B5] tabular-nums whitespace-nowrap">
              {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
            </span>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-4"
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
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#8B5CF6] text-white'
                    : 'bg-[#10101C]/80 text-[#A1A1B5] hover:text-white hover:bg-white/[0.06]'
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
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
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
              className="px-4 py-2 text-sm font-medium rounded-lg bg-[#8B5CF6] text-white hover:bg-[#7C3AED] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          }
        />
      )}
    </div>
  );
}
