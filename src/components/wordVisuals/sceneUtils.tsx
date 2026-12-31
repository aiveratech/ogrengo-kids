import type { ReactNode } from 'react';

export interface VisualProps {
  uid: string;
}

export function renderSharedDefs(uid: string): ReactNode {
  return (
    <defs>
      <radialGradient id={`${uid}-skin`} cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FFE1C6" />
        <stop offset="65%" stopColor="#F4B88F" />
        <stop offset="100%" stopColor="#DF9B6E" />
      </radialGradient>
      <radialGradient id={`${uid}-gold`} cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="55%" stopColor="#FACC15" />
        <stop offset="100%" stopColor="#CA8A04" />
      </radialGradient>
      <linearGradient id={`${uid}-wood`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#D99B5E" />
        <stop offset="60%" stopColor="#B46E32" />
        <stop offset="100%" stopColor="#7C4418" />
      </linearGradient>
      <linearGradient id={`${uid}-sky`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#7DD3FC" />
        <stop offset="100%" stopColor="#E0F2FE" />
      </linearGradient>
      <linearGradient id={`${uid}-grass`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#4ADE80" />
        <stop offset="100%" stopColor="#15803D" />
      </linearGradient>
      <linearGradient id={`${uid}-glass`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
        <stop offset="45%" stopColor="#E0F2FE" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.65" />
      </linearGradient>
      <linearGradient id={`${uid}-steel`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F8FAFC" />
        <stop offset="50%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#64748B" />
      </linearGradient>
      <linearGradient id={`${uid}-cardBg`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#EFF6FF" />
      </linearGradient>
      <filter id={`${uid}-shadow`} x="-15%" y="-15%" width="130%" height="135%">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" floodColor="#0D2B6B" floodOpacity="0.16" />
      </filter>
    </defs>
  );
}

export function renderColorSplash(
  uid: string,
  fill: string,
  border: string,
  bgTint = '#F8FAFC'
): ReactNode {
  return (
    <g>
      <rect x="4" y="4" width="92" height="92" rx="22" fill={bgTint} stroke="#DCE6F5" strokeWidth="2" />
      {/* Realistic glossy paint droplet + wooden brush swatch */}
      <g filter={`url(#${uid}-shadow)`}>
        <path
          d="M50 16 C39 34 22 49 22 65 A28 28 0 0 0 78 65 C78 49 61 34 50 16 Z"
          fill={fill}
          stroke={border}
          strokeWidth="2.5"
        />
        <path
          d="M36 58 Q34 69 44 76"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity="0.72"
        />
        <ellipse cx="42" cy="48" rx="4" ry="7" transform="rotate(-22 42 48)" fill="#FFFFFF" opacity="0.55" />
      </g>
    </g>
  );
}
