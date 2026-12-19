import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="portfolio-surface-subtle rounded-2xl px-6 py-16 text-center flex flex-col items-center gap-5">
      <div className="space-y-2 max-w-md">
        <h3 className="font-display text-xl font-semibold tracking-tight text-[#F5F3EF]">
          {title}
        </h3>
        <p className="text-sm text-[#9B9590] leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
