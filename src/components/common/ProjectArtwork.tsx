import { useState } from 'react';
import { Layers } from 'lucide-react';
import { resolveAssetUrl } from '@/src/lib/validation';

interface ProjectArtworkProps {
  src?: string;
  title: string;
  category?: string;
  slug?: string;
  className?: string;
  aspectClass?: string;
  duotone?: boolean;
}

/**
 * Renders generated project visuals with a resilient zero-broken-image fallback,
 * optional crimson duotone tint that smoothly reveals full color on hover, and
 * a bespoke architectural SVG illustration for slots without a bitmap image.
 */
export function ProjectArtwork({
  src,
  title,
  category,
  slug,
  className = '',
  aspectClass = 'aspect-[4/3]',
  duotone = true,
}: ProjectArtworkProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = src ? resolveAssetUrl(src) : '';

  if (resolvedSrc && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#0C0B0B] ${aspectClass} ${className}`}>
        <img
          src={resolvedSrc}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05] ${
            duotone ? 'contrast-[1.08] saturate-[0.55] group-hover:saturate-100' : ''
          }`}
        />
        {duotone && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-tr from-[#991B1B]/55 via-[#FF4D2D]/18 to-transparent mix-blend-color opacity-85 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#050505]/80 via-[#050505]/15 to-transparent pointer-events-none"
        />
      </div>
    );
  }

  const isEmpire = slug === 'billionaire-empire';

  return (
    <div
      className={`relative overflow-hidden bg-[#0E0B0B] ${aspectClass} ${className} flex items-center justify-center`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-90"
        style={{
          background: isEmpire
            ? 'radial-gradient(circle at 30% 25%, rgba(255, 77, 45, 0.24), transparent 58%), radial-gradient(circle at 75% 80%, rgba(153, 27, 27, 0.28), transparent 52%)'
            : 'radial-gradient(circle at 25% 20%, rgba(255, 77, 45, 0.18), transparent 55%), radial-gradient(circle at 80% 75%, rgba(153, 27, 27, 0.2), transparent 55%)',
        }}
      />

      {isEmpire ? (
        <svg
          viewBox="0 0 400 300"
          className="relative w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          aria-hidden="true"
          fill="none"
        >
          <g stroke="rgba(255, 77, 45, 0.22)" strokeWidth="1">
            <path d="M40 220 L200 130 L360 220 L200 280 Z" />
            <path d="M80 220 L200 152 L320 220 L200 264 Z" />
            <path d="M120 220 L200 175 L280 220 L200 248 Z" />
          </g>
          <g>
            <polygon points="150,210 185,190 185,125 150,145" fill="#1C1414" stroke="#F2B49A" strokeOpacity="0.45" />
            <polygon points="185,190 218,208 218,143 185,125" fill="#120E0E" stroke="#FF4D2D" strokeOpacity="0.5" />
            <polygon points="150,145 185,125 218,143 183,163" fill="#2A1C19" stroke="#F2B49A" strokeOpacity="0.55" />

            <polygon points="200,195 235,175 235,80 200,100" fill="#211615" stroke="#FF4D2D" strokeOpacity="0.6" />
            <polygon points="235,175 268,193 268,98 235,80" fill="#140D0D" stroke="#991B1B" strokeOpacity="0.6" />
            <polygon points="200,100 235,80 268,98 233,118" fill="#321E1A" stroke="#FF4D2D" strokeOpacity="0.75" />

            <polygon points="116,225 146,208 146,162 116,179" fill="#191313" stroke="#F2B49A" strokeOpacity="0.32" />
            <polygon points="146,208 174,224 174,178 146,162" fill="#100C0C" stroke="#991B1B" strokeOpacity="0.35" />
            <polygon points="116,179 146,162 174,178 144,195" fill="#231917" stroke="#F2B49A" strokeOpacity="0.4" />
          </g>
          <path
            d="M110 236 C165 205, 225 155, 290 92"
            stroke="url(#empireCrimsonArc)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <defs>
            <linearGradient id="empireCrimsonArc" x1="110" y1="236" x2="290" y2="92" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F2B49A" stopOpacity="0.35" />
              <stop offset="1" stopColor="#FF4D2D" stopOpacity="0.95" />
            </linearGradient>
          </defs>
        </svg>
      ) : (
        <div className="relative flex flex-col items-center justify-center text-center px-6 gap-3">
          <div className="w-11 h-11 rounded-full border border-[#FF4D2D]/35 bg-[#181212] flex items-center justify-center text-[#F2B49A]">
            <Layers className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-[#F5F3EF] line-clamp-1">{title}</p>
            {category && <p className="text-xs text-[#9B9590]">{category}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
