import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface LogoProps {
  compact?: boolean;
  light?: boolean;
  showTagline?: boolean;
  taglineText?: string;
}

/**
 * Scalable vector reconstruction of the ÖğrenGo Kids brand logo:
 * Speech bubble in electric blue & turquoise, navy graduation cap with orange tassel,
 * orange play triangle inside, and bold Öğren (navy) + Go (electric blue) + Kids wordmark.
 */
export function OgrengoLogo({ compact = false, light = false, showTagline = false, taglineText }: LogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={compact ? 36 : 48}
        height={compact ? 36 : 48}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Speech bubble tail */}
        <path
          d="M17 45L13 57L26 48.5"
          fill="#287CF5"
        />
        {/* Outer speech bubble ring */}
        <path
          d="M12 24C12 16.268 18.268 10 26 10H41C48.732 10 55 16.268 55 24V34C55 41.732 48.732 48 41 48H26C18.268 48 12 41.732 12 34V24Z"
          stroke="url(#ogrengoBubbleGrad)"
          strokeWidth="6.5"
          fill="#FFFFFF"
        />
        {/* Orange play triangle */}
        <path
          d="M29.5 22.2C29.5 21.0 30.8 20.3 31.8 20.9L41.8 27.2C42.7 27.8 42.7 29.2 41.8 29.8L31.8 36.1C30.8 36.7 29.5 36.0 29.5 34.8V22.2Z"
          fill="#FFAB45"
        />
        {/* Graduation cap tilted at top-left */}
        <path d="M2 16L17 8L32 15.5L17 23L2 16Z" fill="#0D2B6B" />
        <path d="M9 19.5V25C9 27 12.6 28.5 17 28.5C21.4 28.5 25 27 25 25V19.5L17 23.2L9 19.5Z" fill="#287CF5" />
        {/* Orange tassel */}
        <path d="M4.5 17.5V26" stroke="#FFAB45" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="4.5" cy="27.2" r="2.6" fill="#FFAB45" />
        <defs>
          <linearGradient id="ogrengoBubbleGrad" x1="12" y1="10" x2="55" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#287CF5" />
            <stop offset="1" stopColor="#19C6C5" />
          </linearGradient>
        </defs>
      </svg>

      <div className="min-w-0">
        <div
          className={`font-display font-extrabold tracking-tight leading-none whitespace-nowrap ${
            compact ? 'text-xl' : 'text-2xl sm:text-3xl'
          }`}
        >
          <span className={light ? 'text-white' : 'text-[#0D2B6B]'}>Öğren</span>
          <span className={light ? 'text-[#19C6C5]' : 'text-[#287CF5]'}>Go</span>
          <span className={`ml-1.5 text-xs font-extrabold tracking-wide align-baseline ${light ? 'text-[#FFD23F]' : 'text-[#287CF5]'}`}>Kids</span>
          <sup className={`text-[10px] font-semibold ml-0.5 ${light ? 'text-white/75' : 'text-[#287CF5]'}`}>®</sup>
        </div>
        {showTagline && (
          <p className={`text-xs mt-1 font-medium truncate ${light ? 'text-white/85' : 'text-[#52678E]'}`}>
            {taglineText || 'Öğren. Konuş. Dünyayı Keşfet.'}
          </p>
        )}
      </div>
    </div>
  );
}

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({ src, alt, className = '', fallbackLabel }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#287CF5]/15 to-[#19C6C5]/20 text-[#0D2B6B] ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-7 h-7 text-[#287CF5] mb-1" />
        {fallbackLabel && <span className="text-xs font-semibold px-2 text-center">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function ProgressRing({
  value,
  max,
  size = 56,
  stroke = 5,
  color = '#287CF5',
  trackColor = '#DCE6F5',
  label,
}: {
  value: number;
  max: number;
  size?: number;
  stroke?: number;
  color?: string;
  trackColor?: string;
  label?: string;
}) {
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const ratio = Math.max(0, Math.min(1, max === 0 ? 0 : value / max));
  const dashOffset = circumference * (1 - ratio);

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      {label !== undefined && (
        <span className="absolute text-xs font-bold text-[#0D2B6B] tabular-nums">{label}</span>
      )}
    </div>
  );
}
