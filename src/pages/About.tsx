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
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-16">
      <header className="space-y-5 max-w-3xl">
        <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#E5E5E5]">
          {profile.fullName || 'Harshul Jain'}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#FFFFFF] text-balance">
          About <span className="font-editorial text-[#E5E5E5] font-normal">me.</span>
        </h1>
        <p className="text-base sm:text-lg text-[#D4D4D4] leading-relaxed whitespace-pre-line">
          {profile.aboutIntro}
        </p>
        {profile.location && (
          <p className="text-sm text-[#8A8A8A]">Based in {profile.location}</p>
        )}
      </header>

      <div className="border-b border-white/[0.08]">
        {sections.map((section) => (
          <section
            key={section.number}
            className="py-10 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
          >
            <div className="md:col-span-4 space-y-1.5">
              <span className="font-mono text-xs text-[#E5E5E5] tabular-nums">
                {section.number}
              </span>
              <h2 className="font-display text-2xl font-semibold text-[#FFFFFF] tracking-tight">
                {section.title}
              </h2>
            </div>
            <div className="md:col-span-8">
              <p className="text-base text-[#8A8A8A] leading-relaxed whitespace-pre-line max-w-[65ch]">
                {section.body}
              </p>
            </div>
          </section>
        ))}
      </div>

      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-2">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-[#FFFFFF]">
            Explore the rest of the portfolio
          </h2>
          <p className="text-sm text-[#8A8A8A]">
            Browse technical skills, milestones, or get in touch directly.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/skills"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium rounded-full border border-white/15 text-[#FFFFFF] hover:border-[#FF5B22]/50 transition-colors"
          >
            <span>Skills</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold rounded-full bg-[#FF5B22] text-[#000000] hover:bg-[#FF7240] transition-colors"
          >
            <span>Contact</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
