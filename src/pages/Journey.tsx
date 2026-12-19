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
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-12">
      <header className="space-y-4 max-w-2xl">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-white">
          Journey & Achievements
        </h1>
        <p className="text-base text-[#A1A1B5] leading-relaxed">
          Education, project milestones, certifications, hackathons, and learning chapters—editable
          through the private admin dashboard.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Filter journey timeline"
        className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-4"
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
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#8B5CF6] text-white'
                  : 'bg-[#10101C]/80 text-[#A1A1B5] hover:text-white hover:bg-white/[0.06]'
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
              className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
            >
              <div className="md:col-span-3 space-y-1">
                <p className="font-mono text-xs text-[#C4B5FD] tabular-nums">
                  {item.dateRange}
                </p>
                <p className="text-xs text-[#A1A1B5]">{item.category}</p>
              </div>
              <div className="md:col-span-9 space-y-3">
                <div className="space-y-1">
                  <h2 className="font-display text-xl font-semibold text-white tracking-tight">
                    {item.title}
                  </h2>
                  {item.subtitle && (
                    <p className="text-sm text-[#A1A1B5]">{item.subtitle}</p>
                  )}
                </div>

                {item.description && (
                  <p className="text-sm sm:text-base text-[#D4D4E4] leading-relaxed whitespace-pre-line max-w-[65ch]">
                    {item.description}
                  </p>
                )}

                {item.highlights.length > 0 && (
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#A1A1B5]">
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
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C4B5FD] hover:text-white transition-colors"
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
