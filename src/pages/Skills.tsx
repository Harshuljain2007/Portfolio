import { useEffect, useMemo, useState } from 'react';
import { EmptyState } from '@/src/components/common/EmptyState';
import { LoadingState } from '@/src/components/common/LoadingState';
import { SKILL_CATEGORIES } from '@/src/lib/constants';
import { getSkills } from '@/src/lib/firestore';
import type { Skill, SkillCategory } from '@/src/types/portfolio';

export function Skills() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    getSkills()
      .then((data) => {
        if (!active) return;
        setSkills(data);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to load skills right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const grouped = useMemo(() => {
    const categories =
      selectedCategory === 'All' ? SKILL_CATEGORIES : [selectedCategory];
    return categories.map((category) => ({
      category,
      items: skills.filter((skill) => skill.category === category),
    }));
  }, [skills, selectedCategory]);

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-12">
      <header className="space-y-4 max-w-2xl">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-white">
          Skills & Stack
        </h1>
        <p className="text-base text-[#A1A1B5] leading-relaxed">
          Languages, frameworks, data tools, and engineering areas organized cleanly by discipline—without
          arbitrary percentage ratings.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Filter skills by category"
        className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-4"
      >
        {(['All', ...SKILL_CATEGORIES] as const).map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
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

      {loading ? (
        <LoadingState label="Loading skills index..." />
      ) : error ? (
        <EmptyState title="Skills unavailable" description={error} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {grouped.map(({ category, items }) => (
            <section
              key={category}
              className="portfolio-surface rounded-2xl p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.08] pb-3">
                <h2 className="font-display text-xl font-semibold text-white">
                  {category}
                </h2>
                <span className="text-xs text-[#A1A1B5] tabular-nums">
                  {items.length} {items.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              {items.length > 0 ? (
                <ul className="divide-y divide-white/[0.06]">
                  {items.map((skill) => (
                    <li key={skill.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <p className="text-sm font-medium text-white">{skill.name}</p>
                      {skill.notes && (
                        <p className="text-xs text-[#A1A1B5] leading-relaxed">
                          {skill.notes}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#A1A1B5]/75">
                  No skills added in this category yet. Manage entries from the Admin Dashboard.
                </p>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
