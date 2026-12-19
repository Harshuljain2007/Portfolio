import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="portfolio-surface-subtle rounded-2xl px-6 py-14 text-center flex flex-col items-center gap-4">
      <div className="space-y-2 max-w-md">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <p className="text-sm text-[#A1A1B5] leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
