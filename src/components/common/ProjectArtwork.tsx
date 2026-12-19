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
}

/**
 * Renders generated project visuals with a resilient zero-broken-image fallback
 * and a bespoke architectural SVG illustration for slots without a bitmap image
 * (e.g., Billionaire Empire).
 */
export function ProjectArtwork({
  src,
  title,
  category,
  slug,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: ProjectArtworkProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = src ? resolveAssetUrl(src) : '';

  if (resolvedSrc && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#10101C] ${aspectClass} ${className}`}>
        <img
          src={resolvedSrc}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#080810]/65 via-transparent to-transparent pointer-events-none"
        />
      </div>
    );
  }

  const isEmpire = slug === 'billionaire-empire';

  return (
    <div
      className={`relative overflow-hidden bg-[#0D0D18] ${aspectClass} ${className} flex items-center justify-center`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-80"
        style={{
          background: isEmpire
            ? 'radial-gradient(circle at 30% 25%, rgba(139, 92, 246, 0.24), transparent 58%), radial-gradient(circle at 75% 80%, rgba(59, 130, 246, 0.20), transparent 52%)'
            : 'radial-gradient(circle at 25% 20%, rgba(139, 92, 246, 0.18), transparent 55%), radial-gradient(circle at 80% 75%, rgba(59, 130, 246, 0.15), transparent 55%)',
        }}
      />

      {isEmpire ? (
        <svg
          viewBox="0 0 400 300"
          className="relative w-full h-full"
          aria-hidden="true"
          fill="none"
        >
          <g stroke="rgba(139, 92, 246, 0.18)" strokeWidth="1">
            <path d="M40 220 L200 130 L360 220 L200 280 Z" />
            <path d="M80 220 L200 152 L320 220 L200 264 Z" />
            <path d="M120 220 L200 175 L280 220 L200 248 Z" />
          </g>
          <g>
            <polygon points="150,210 185,190 185,125 150,145" fill="#18182B" stroke="#3B82F6" strokeOpacity="0.45" />
            <polygon points="185,190 218,208 218,143 185,125" fill="#111120" stroke="#8B5CF6" strokeOpacity="0.45" />
            <polygon points="150,145 185,125 218,143 183,163" fill="#23233B" stroke="#8B5CF6" strokeOpacity="0.55" />

            <polygon points="200,195 235,175 235,80 200,100" fill="#1C1C32" stroke="#8B5CF6" strokeOpacity="0.6" />
            <polygon points="235,175 268,193 268,98 235,80" fill="#121222" stroke="#3B82F6" strokeOpacity="0.5" />
            <polygon points="200,100 235,80 268,98 233,118" fill="#292948" stroke="#A78BFA" strokeOpacity="0.7" />

            <polygon points="116,225 146,208 146,162 116,179" fill="#151526" stroke="#3B82F6" strokeOpacity="0.35" />
            <polygon points="146,208 174,224 174,178 146,162" fill="#0F0F1B" stroke="#3B82F6" strokeOpacity="0.25" />
            <polygon points="116,179 146,162 174,178 144,195" fill="#1E1E34" stroke="#3B82F6" strokeOpacity="0.4" />
          </g>
          <path
            d="M110 236 C165 205, 225 155, 290 92"
            stroke="url(#empireArc)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <defs>
            <linearGradient id="empireArc" x1="110" y1="236" x2="290" y2="92" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3B82F6" stopOpacity="0.3" />
              <stop offset="1" stopColor="#8B5CF6" stopOpacity="0.9" />
            </linearGradient>
          </defs>
        </svg>
      ) : (
        <div className="relative flex flex-col items-center justify-center text-center px-6 gap-3">
          <div className="w-11 h-11 rounded-xl border border-[#8B5CF6]/25 bg-[#151525] flex items-center justify-center text-[#A78BFA]">
            <Layers className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-white line-clamp-1">{title}</p>
            {category && <p className="text-xs text-[#A1A1B5]">{category}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
