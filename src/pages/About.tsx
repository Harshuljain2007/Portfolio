import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '@/src/contexts/PortfolioContext';

export function About() {
  const { profile } = usePortfolio();

  const sections = [
    {
      number: '01',
      title: 'Education',
      body: profile.educationSummary,
    },
    {
      number: '02',
      title: 'AI & Data Science Interests',
      body: profile.aiInterests,
    },
    {
      number: '03',
      title: 'Technical Journey',
      body: profile.technicalJourney,
    },
    {
      number: '04',
      title: 'Current Learning Focus',
      body: profile.currentFocus,
    },
    {
      number: '05',
      title: 'Career Interests',
      body: profile.careerInterests,
    },
  ].filter((section) => Boolean(section.body?.trim()));

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-16">
      <header className="space-y-5 max-w-3xl">
        <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#C4B5FD]">
          {profile.fullName || 'Harshul Jain'}
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-white text-balance">
          About Me
        </h1>
        <p className="text-base sm:text-lg text-[#D4D4E4] leading-relaxed whitespace-pre-line">
          {profile.aboutIntro}
        </p>
        {profile.location && (
          <p className="text-sm text-[#A1A1B5]">Based in {profile.location}</p>
        )}
      </header>

      <div className="space-y-2">
        {sections.map((section) => (
          <section
            key={section.number}
            className="py-9 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
          >
            <div className="md:col-span-4 space-y-1">
              <span className="font-mono text-xs text-[#A1A1B5] tabular-nums">
                {section.number}.
              </span>
              <h2 className="font-display text-xl font-semibold text-white tracking-tight">
                {section.title}
              </h2>
            </div>
            <div className="md:col-span-8">
              <p className="text-base text-[#A1A1B5] leading-relaxed whitespace-pre-line max-w-[65ch]">
                {section.body}
              </p>
            </div>
          </section>
        ))}
      </div>

      <section className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-white">
            Explore the rest of my portfolio
          </h2>
          <p className="text-sm text-[#A1A1B5]">
            Browse technical skills, milestones, or get in touch directly.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            to="/skills"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium rounded-lg border border-white/15 text-white hover:border-[#8B5CF6]/50 transition-colors"
          >
            <span>Skills</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] text-white hover:bg-[#7C3AED] transition-colors"
          >
            <span>Contact</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
