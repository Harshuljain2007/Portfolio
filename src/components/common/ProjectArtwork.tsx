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
      <div className={`relative overflow-hidden bg-[#0A0A0A] ${aspectClass} ${className}`}>
        <img
          src={resolvedSrc}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05] ${
            duotone ? 'grayscale contrast-[1.12] brightness-90 group-hover:grayscale-0 group-hover:brightness-100' : ''
          }`}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none"
        />
      </div>
    );
  }

  const isEmpire = slug === 'billionaire-empire';

  return (
    <div
      className={`relative overflow-hidden bg-[#0B0B0B] ${aspectClass} ${className} flex items-center justify-center`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-90"
        style={{
          background:
            'radial-gradient(circle at 28% 22%, rgba(255, 255, 255, 0.08), transparent 56%), radial-gradient(circle at 75% 78%, rgba(255, 91, 34, 0.08), transparent 52%)',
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
            <polygon points="150,210 185,190 185,125 150,145" fill="#161616" stroke="#E5E5E5" strokeOpacity="0.45" />
            <polygon points="185,190 218,208 218,143 185,125" fill="#120E0E" stroke="#FF5B22" strokeOpacity="0.5" />
            <polygon points="150,145 185,125 218,143 183,163" fill="#1F1F1F" stroke="#E5E5E5" strokeOpacity="0.55" />

            <polygon points="200,195 235,175 235,80 200,100" fill="#191919" stroke="#FF5B22" strokeOpacity="0.6" />
            <polygon points="235,175 268,193 268,98 235,80" fill="#111111" stroke="#262626" strokeOpacity="0.6" />
            <polygon points="200,100 235,80 268,98 233,118" fill="#242424" stroke="#FF5B22" strokeOpacity="0.75" />

            <polygon points="116,225 146,208 146,162 116,179" fill="#141414" stroke="#E5E5E5" strokeOpacity="0.32" />
            <polygon points="146,208 174,224 174,178 146,162" fill="#0D0D0D" stroke="#262626" strokeOpacity="0.35" />
            <polygon points="116,179 146,162 174,178 144,195" fill="#1C1C1C" stroke="#E5E5E5" strokeOpacity="0.4" />
          </g>
          <path
            d="M110 236 C165 205, 225 155, 290 92"
            stroke="url(#empireCrimsonArc)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <defs>
            <linearGradient id="empireCrimsonArc" x1="110" y1="236" x2="290" y2="92" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E5E5E5" stopOpacity="0.35" />
              <stop offset="1" stopColor="#FF5B22" stopOpacity="0.95" />
            </linearGradient>
          </defs>
        </svg>
      ) : (
        <div className="relative flex flex-col items-center justify-center text-center px-6 gap-3">
          <div className="w-11 h-11 rounded-full border border-[#FF5B22]/35 bg-[#141414] flex items-center justify-center text-[#E5E5E5]">
            <Layers className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-[#FFFFFF] line-clamp-1">{title}</p>
            {category && <p className="text-xs text-[#8A8A8A]">{category}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
