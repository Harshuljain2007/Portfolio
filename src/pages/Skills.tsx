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
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-12">
      <header className="space-y-4 max-w-2xl">
        <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#F2B49A]">
          Capabilities Index
        </p>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F5F3EF]">
          Skills <span className="font-editorial text-[#F2B49A] font-normal">&amp; stack</span>
        </h1>
        <p className="text-base text-[#9B9590] leading-relaxed">
          Languages, frameworks, data tools, and engineering areas organized cleanly by discipline—without
          arbitrary percentage ratings.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Filter skills by category"
        className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-5"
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

      {loading ? (
        <LoadingState label="Loading skills index..." />
      ) : error ? (
        <EmptyState title="Skills unavailable" description={error} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {grouped.map(({ category, items }, idx) => (
            <section
              key={category}
              className="portfolio-surface rounded-2xl p-7 space-y-5 transition-colors hover:border-[#FF4D2D]/30"
            >
              <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.08] pb-3.5">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-[#F2B49A] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h2 className="font-display text-xl font-semibold text-[#F5F3EF]">
                    {category}
                  </h2>
                </div>
                <span className="font-mono text-xs text-[#9B9590] tabular-nums">
                  {items.length}
                </span>
              </div>

              {items.length > 0 ? (
                <ul className="divide-y divide-white/[0.06]">
                  {items.map((skill) => (
                    <li key={skill.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <p className="text-sm font-medium text-[#F5F3EF]">{skill.name}</p>
                      {skill.notes && (
                        <p className="text-xs text-[#9B9590] leading-relaxed">
                          {skill.notes}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#9B9590]/80">
                  No skills added in this category yet. Manage entries from Admin → Skills.
                </p>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
