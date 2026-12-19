import { useEffect, useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { EmptyState } from '@/src/components/common/EmptyState';
import { LoadingState } from '@/src/components/common/LoadingState';
import { getAchievements, getExperienceEntries } from '@/src/lib/firestore';
import { safeExternalHref } from '@/src/lib/validation';
import type { Achievement, ExperienceEntry } from '@/src/types/portfolio';

type FilterType =
  | 'All'
  | 'Education'
  | 'Experience'
  | 'Projects'
  | 'Certifications'
  | 'Hackathons'
  | 'Achievements'
  | 'Learning Milestones';

const FILTERS: FilterType[] = [
  'All',
  'Education',
  'Experience',
  'Projects',
  'Certifications',
  'Hackathons',
  'Achievements',
  'Learning Milestones',
];

interface TimelineItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  dateRange: string;
  description: string;
  highlights: string[];
  link: string | null;
  displayOrder: number;
}

export function Journey() {
  const [experience, setExperience] = useState<ExperienceEntry[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('All');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([getExperienceEntries(), getAchievements()])
      .then(([expData, achData]) => {
        if (!active) return;
        setExperience(expData);
        setAchievements(achData);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load timeline records right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const items = useMemo<TimelineItem[]>(() => {
    const expItems: TimelineItem[] = experience.map((entry) => ({
      id: `exp-${entry.id}`,
      title: entry.title,
      subtitle: [entry.organization, entry.location].filter(Boolean).join(' · '),
      category: entry.entryType,
      dateRange: entry.current
        ? `${entry.startDate} — Present`
        : entry.endDate
          ? `${entry.startDate} — ${entry.endDate}`
          : entry.startDate,
      description: entry.description,
      highlights: entry.highlights,
      link: null,
      displayOrder: entry.displayOrder,
    }));

    const achItems: TimelineItem[] = achievements.map((entry) => ({
      id: `ach-${entry.id}`,
      title: entry.title,
      subtitle: entry.issuer,
      category: entry.category,
      dateRange: entry.date,
      description: entry.description,
      highlights: [],
      link: safeExternalHref(entry.credentialUrl),
      displayOrder: entry.displayOrder,
    }));

    const combined = [...expItems, ...achItems].sort((a, b) => a.displayOrder - b.displayOrder);
    if (filter === 'All') return combined;
    if (filter === 'Learning Milestones') {
      return combined.filter(
        (item) =>
          item.category === 'Learning Milestone' || item.category === 'Learning Milestones'
      );
    }
    return combined.filter((item) => item.category === filter);
  }, [experience, achievements, filter]);

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-12">
      <header className="space-y-4 max-w-2xl">
        <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#F2B49A]">
          Timeline &amp; Records
        </p>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F5F3EF]">
          Journey <span className="font-editorial text-[#F2B49A] font-normal">&amp; milestones</span>
        </h1>
        <p className="text-base text-[#9B9590] leading-relaxed">
          Education, project milestones, certifications, hackathons, and learning chapters—editable
          through the private admin dashboard.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Filter journey timeline"
        className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-5"
      >
        {FILTERS.map((entry) => {
          const active = filter === entry;
          return (
            <button
              key={entry}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setFilter(entry)}
              className={`px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#FF4D2D] text-[#050505] font-semibold'
                  : 'bg-[#0C0B0B] text-[#9B9590] hover:text-[#F5F3EF] hover:bg-white/[0.06] border border-white/[0.06]'
              }`}
            >
              {entry}
            </button>
          );
        })}
      </div>

      {loading ? (
        <LoadingState label="Loading timeline..." />
      ) : error ? (
        <EmptyState title="Timeline unavailable" description={error} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No milestones published in this view"
          description="Add verified education, experience, certifications, or hackathon records through the Admin Dashboard to populate this timeline."
        />
      ) : (
        <ol className="divide-y divide-white/[0.08] border-t border-b border-white/[0.08]">
          {items.map((item) => (
            <li
              key={item.id}
              className="py-9 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
            >
              <div className="md:col-span-3 space-y-1">
                <p className="font-mono text-xs text-[#F2B49A] tabular-nums">
                  {item.dateRange}
                </p>
                <p className="text-xs text-[#9B9590]">{item.category}</p>
              </div>
              <div className="md:col-span-9 space-y-3">
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-semibold text-[#F5F3EF] tracking-tight">
                    {item.title}
                  </h2>
                  {item.subtitle && (
                    <p className="text-sm text-[#9B9590]">{item.subtitle}</p>
                  )}
                </div>

                {item.description && (
                  <p className="text-sm sm:text-base text-[#D7D2CC] leading-relaxed whitespace-pre-line max-w-[65ch]">
                    {item.description}
                  </p>
                )}

                {item.highlights.length > 0 && (
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#9B9590]">
                    {item.highlights.map((point, idx) => (
                      <li key={idx}>{point}</li>
                    ))}
                  </ul>
                )}

                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F2B49A] hover:text-[#FF4D2D] transition-colors"
                  >
                    <span>View Credential</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
