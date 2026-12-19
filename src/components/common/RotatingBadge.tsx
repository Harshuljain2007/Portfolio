import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface RotatingBadgeProps {
  to: string;
  label: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function RotatingBadge({
  to,
  label,
  size = 'md',
  className = '',
}: RotatingBadgeProps) {
  const dim = size === 'sm' ? 'w-24 h-24' : 'w-32 h-32';
  const core = size === 'sm' ? 'w-11 h-11' : 'w-14 h-14';
  const textId = `badge-arc-${label.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}-${size}`;

  return (
    <Link
      to={to}
      aria-label={label}
      className={`group relative inline-flex items-center justify-center ${dim} rounded-full bg-[#0C0B0B]/85 backdrop-blur-md border border-white/10 hover:border-[#FF4D2D]/60 transition-colors duration-300 shrink-0 ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full animate-slow-spin"
        aria-hidden="true"
      >
        <defs>
          <path
            id={textId}
            d="M 60, 60 m -43, 0 a 43,43 0 1,1 86,0 a 43,43 0 1,1 -86,0"
          />
        </defs>
        <text
          fill="#F5F3EF"
          fillOpacity="0.82"
          fontSize="9.5"
          fontWeight="600"
          letterSpacing="2.4"
        >
          <textPath href={`#${textId}`} startOffset="0%">
            {`${label.toUpperCase()} · ${label.toUpperCase()} · `}
          </textPath>
        </text>
      </svg>

      <span
        className={`absolute ${core} rounded-full bg-[#FF4D2D] text-[#050505] flex items-center justify-center shadow-[0_8px_28px_rgba(255,77,45,0.42)] transition-transform duration-300 ease-out group-hover:scale-110`}
      >
        <ArrowUpRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </Link>
  );
}
