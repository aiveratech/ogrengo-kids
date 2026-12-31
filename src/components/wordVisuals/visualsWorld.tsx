import type { ReactNode } from 'react';

const NUMBER_MAP: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

const SHAPE_COLORS: Record<string, { bg: string; fill: string; stroke: string; rim: string }> = {
  circle: { bg: '#EFF6FF', fill: '#3B82F6', stroke: '#1D4ED8', rim: '#93C5FD' },
  oval: { bg: '#F0FDFA', fill: '#14B8A6', stroke: '#0F766E', rim: '#99F6E4' },
  square: { bg: '#FEF3C7', fill: '#F59E0B', stroke: '#B45309', rim: '#FDE68A' },
  triangle: { bg: '#DCFCE7', fill: '#22C55E', stroke: '#15803D', rim: '#86EFAC' },
  rectangle: { bg: '#EDE9FE', fill: '#8B5CF6', stroke: '#5B21B6', rim: '#DDD6FE' },
  star: { bg: '#FEFCE8', fill: '#FACC15', stroke: '#CA8A04', rim: '#FEF9C3' },
  heart: { bg: '#FDF2F8', fill: '#EC4899', stroke: '#9D174D', rim: '#FBCFE8' },
  diamond: { bg: '#ECFEFF', fill: '#06B6D4', stroke: '#0E7490', rim: '#A5F3FC' },
  hexagon: { bg: '#FFF7ED', fill: '#F97316', stroke: '#C2410C', rim: '#FED7AA' },
};

export function renderWorldVisual(word: string, uid: string): ReactNode | null {
  // ── NUMBERS 1–10 (Clear numeral + countable golden dots!) ────────────────
  if (NUMBER_MAP[word] !== undefined) {
    const n = NUMBER_MAP[word];
    const dots = Array.from({ length: n }, (_, i) => {
      const cols = n <= 5 ? n : 5;
      const row = Math.floor(i / 5);
      const col = i % 5;
      const totalInRow = row === 0 ? Math.min(n, cols) : n - 5;
      const startX = 50 - ((totalInRow - 1) * 14) / 2;
      return { cx: startX + col * 14, cy: n <= 5 ? 77 : row === 0 ? 70 : 83 };
    });
    return (
      <g>
        <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
        <g filter={`url(#${uid}-shadow)`}>
          <rect x="18" y="13" width="64" height="47" rx="14" fill="#2563EB" stroke="#1D4ED8" strokeWidth="2.5" />
          <text
            x="50"
            y="48"
            textAnchor="middle"
            fontSize="35"
            fontWeight="800"
            fontFamily="Poppins, Inter, sans-serif"
            fill="#FFFFFF"
          >
            {n}
          </text>
        </g>
        {dots.map((d, idx) => (
          <circle key={idx} cx={d.cx} cy={d.cy} r="5" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
        ))}
      </g>
    );
  }

  // ── SHAPES (3D shaded tactile Montessori blocks) ───────────────────────────
  if (SHAPE_COLORS[word]) {
    const c = SHAPE_COLORS[word];
    const pathMap: Record<string, string> = {
      circle: 'M50 18 A32 32 0 1 0 50 82 A32 32 0 1 0 50 18 Z',
      oval: 'M50 22 C73 22 85 35 85 50 C85 65 73 78 50 78 C27 78 15 65 15 50 C15 35 27 22 50 22 Z',
      square: 'M21 21 H79 V79 H21 Z',
      triangle: 'M50 17 L84 79 H16 Z',
      rectangle: 'M14 30 H86 V70 H14 Z',
      star: 'M50 14 L60 39 L87 40 L66 57 L73 84 L50 68 L27 84 L34 57 L13 40 L40 39 Z',
      heart: 'M50 82 C42 72 15 54 17 34 C19 14 44 14 50 31 C58 14 82 14 84 34 C86 54 58 72 50 82 Z',
      diamond: 'M50 14 L84 50 L50 86 L16 50 Z',
      hexagon: 'M31 18 H69 L88 50 L69 82 H31 L12 50 Z',
    };
    return (
      <g>
        <rect x="4" y="4" width="92" height="92" rx="22" fill={c.bg} />
        <ellipse cx="50" cy="86" rx="24" ry="4.5" fill="#0D2B6B" opacity="0.12" />
        <g filter={`url(#${uid}-shadow)`}>
          <path d={pathMap[word]} fill={c.fill} stroke={c.stroke} strokeWidth="3" strokeLinejoin="round" />
          <path d={pathMap[word]} fill="none" stroke={c.rim} strokeWidth="2.5" opacity="0.45" transform="scale(0.84) translate(9.5, 9.5)" />
        </g>
      </g>
    );
  }

  switch (word) {
    // ── CLOTHES ───────────────────────────────────────────────────────────────
    case 'shirt':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            <path
              d="M36 20 L16 32 L22 50 L32 45 V81 H68 V45 L78 50 L84 32 L64 20 Q50 28 36 20 Z"
              fill="#3B82F6"
              stroke="#1D4ED8"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M37 21 Q50 32 63 21" fill="none" stroke="#FFFFFF" strokeWidth="3" />
            <rect x="53" y="40" width="9" height="10" rx="2" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'trousers':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Denim trousers */}
            <path
              d="M28 17 H72 L76 83 H56 L50 47 L44 83 H24 Z"
              fill="#2563EB"
              stroke="#1E3A8A"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="28" y="17" width="44" height="8" rx="1.5" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
            <circle cx="50" cy="21" r="2" fill="#FACC15" />
            <path d="M50 25 V39 M29 31 Q37 31 37 25 M71 31 Q63 31 63 25" fill="none" stroke="#93C5FD" strokeWidth="1.8" />
          </g>
        </g>
      );

    case 'dress':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FDF2F8" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Straps & bodice */}
            <path d="M35 16 L41 31 H59 L65 16" fill="none" stroke="#BE185D" strokeWidth="4.5" strokeLinecap="round" />
            <polygon points="36,27 64,27 62,45 38,45" fill="#EC4899" stroke="#9D174D" strokeWidth="2.5" />
            {/* Waist ribbon */}
            <rect x="37" y="43" width="26" height="5" rx="2" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
            {/* Flared pleated skirt */}
            <polygon points="38,48 62,48 80,82 20,82" fill="#F472B6" stroke="#9D174D" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M44 48 L36 82 M50 48 V82 M56 48 L64 82" stroke="#DB2777" strokeWidth="1.5" opacity="0.55" />
          </g>
        </g>
      );

    case 'skirt':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#F5F3FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Waistband clearly at top-center (waist garment, no dress bodice) */}
            <rect x="30" y="29" width="40" height="9" rx="3" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2.5" />
            <circle cx="50" cy="33.5" r="2.2" fill="#FDE047" />
            {/* Pleated A-line skirt */}
            <polygon points="30,38 70,38 83,76 17,76" fill="#A855F7" stroke="#4C1D95" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M39 38 L31 76 M50 38 V76 M61 38 L69 76" stroke="#7E22CE" strokeWidth="2" opacity="0.55" />
          </g>
        </g>
      );

    case 'shoes':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFEFF" />
          <ellipse cx="50" cy="81" rx="34" ry="5" fill="#0F172A" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Left sneaker behind */}
            <path d="M16 55 Q27 55 32 41 L46 53 Q58 55 62 63 V68 H16 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
            <rect x="15" y="64" width="48" height="6" rx="3" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
            {/* Front colorful sneaker */}
            <path d="M32 62 Q43 60 49 44 L64 56 Q77 58 84 68 V75 H32 Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.5" />
            <rect x="31" y="71" width="54" height="7" rx="3.5" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.8" />
            <path d="M56 54 L63 51 M60 58 L67 55" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'socks':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEF2F2" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Left sock */}
            <path d="M22 20 H44 V58 Q44 70 59 73 Q63 82 52 84 H22 Q16 74 22 61 Z" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" />
            <rect x="22" y="20" width="22" height="7" fill="#FEF08A" stroke="#C2410C" strokeWidth="2" />
            {/* Right sock */}
            <path d="M48 16 H70 V54 Q70 66 85 69 Q89 78 78 80 H48 Q42 70 48 57 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
            <rect x="48" y="16" width="22" height="7" fill="#FFFFFF" stroke="#0369A1" strokeWidth="2" />
            <path d="M48 33 H70 M48 41 H70" stroke="#FFFFFF" strokeWidth="3" />
          </g>
        </g>
      );

    case 'hat':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <ellipse cx="50" cy="74" rx="34" ry="6" fill="#78350F" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Straw/sun hat crown + wide brim + colorful ribbon */}
            <path d="M27 56 Q29 21 50 21 Q71 21 73 56 Z" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
            <rect x="28" y="47" width="44" height="8" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
            <ellipse cx="50" cy="59" rx="39" ry="10" fill="#FDE047" stroke="#B45309" strokeWidth="2.5" />
          </g>
        </g>
      );

    case 'coat':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEF2F2" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Long warm winter coat with fur collar & buttons */}
            <path
              d="M36 19 L17 31 L20 61 L30 59 L25 84 H75 L70 59 L80 61 L83 31 L64 19 Z"
              fill="#B91C1C"
              stroke="#7F1D1D"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Fluffy cream collar */}
            <path d="M35 19 Q50 32 65 19 Q68 27 50 34 Q32 27 35 19 Z" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
            <path d="M50 34 V84" stroke="#7F1D1D" strokeWidth="2" />
            <circle cx="44" cy="44" r="2.5" fill="#FACC15" />
            <circle cx="56" cy="44" r="2.5" fill="#FACC15" />
            <circle cx="44" cy="58" r="2.5" fill="#FACC15" />
            <circle cx="56" cy="58" r="2.5" fill="#FACC15" />
          </g>
        </g>
      );

    case 'jacket':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFDF5" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Sporty zip-up jacket */}
            <path
              d="M35 21 L15 33 L21 57 L32 54 V78 H68 V54 L79 57 L85 33 L65 21 Z"
              fill="#10B981"
              stroke="#047857"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Ribbed collar, cuffs & waist hem */}
            <rect x="35" y="18" width="30" height="7" rx="3" fill="#065F46" />
            <rect x="32" y="73" width="36" height="6" rx="2" fill="#065F46" />
            {/* Front zipper */}
            <path d="M50 25 V73" stroke="#E2E8F0" strokeWidth="3" strokeDasharray="3 2" />
            <circle cx="50" cy="31" r="2.5" fill="#FACC15" />
          </g>
        </g>
      );

    // ── TOYS ──────────────────────────────────────────────────────────────────
    case 'ball':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#F5F3FF" />
          <ellipse cx="50" cy="85" rx="24" ry="4.5" fill="#0D2B6B" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            <circle cx="50" cy="50" r="30" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
            {/* Classic soccer / colorful play ball panels */}
            <polygon points="50,37 62,46 57,60 43,60 38,46" fill="#0D2B6B" />
            <polygon points="50,20 58,28 42,28" fill="#EF4444" />
            <polygon points="21,47 30,42 32,57" fill="#3B82F6" />
            <polygon points="79,47 70,42 68,57" fill="#22C55E" />
            <polygon points="36,76 43,68 57,68 64,76" fill="#FACC15" />
            <circle cx="39" cy="32" r="4" fill="#FFFFFF" opacity="0.65" />
          </g>
        </g>
      );

    case 'teddy':
    case 'teddy bear':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF7ED" />
          <ellipse cx="50" cy="86" rx="24" ry="5" fill="#78350F" opacity="0.15" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Bear ears */}
            <circle cx="31" cy="24" r="9.5" fill="#B46E32" stroke="#78350F" strokeWidth="2" />
            <circle cx="31" cy="24" r="5" fill="#FDE68A" />
            <circle cx="69" cy="24" r="9.5" fill="#B46E32" stroke="#78350F" strokeWidth="2" />
            <circle cx="69" cy="24" r="5" fill="#FDE68A" />
            {/* Plush body + sitting legs + paws */}
            <ellipse cx="50" cy="64" rx="20" ry="19" fill="#B46E32" stroke="#78350F" strokeWidth="2.2" />
            <ellipse cx="50" cy="65" rx="12" ry="13" fill="#FDE68A" />
            <ellipse cx="29" cy="62" rx="8" ry="6" transform="rotate(-25 29 62)" fill="#B46E32" stroke="#78350F" strokeWidth="2" />
            <ellipse cx="71" cy="62" rx="8" ry="6" transform="rotate(25 71 62)" fill="#B46E32" stroke="#78350F" strokeWidth="2" />
            <circle cx="34" cy="79" r="8.5" fill="#B46E32" stroke="#78350F" strokeWidth="2" />
            <circle cx="34" cy="79" r="4.5" fill="#FDE68A" />
            <circle cx="66" cy="79" r="8.5" fill="#B46E32" stroke="#78350F" strokeWidth="2" />
            <circle cx="66" cy="79" r="4.5" fill="#FDE68A" />
            {/* Cute bow tie */}
            <polygon points="41,49 50,53 41,57" fill="#EF4444" stroke="#991B1B" strokeWidth="1.2" />
            <polygon points="59,49 50,53 59,57" fill="#EF4444" stroke="#991B1B" strokeWidth="1.2" />
            <circle cx="50" cy="53" r="2.8" fill="#DC2626" />
            {/* Round plush head */}
            <circle cx="50" cy="36" r="18" fill="#C27D40" stroke="#78350F" strokeWidth="2.2" />
            <ellipse cx="50" cy="40" rx="8.5" ry="6.5" fill="#FEF3C7" />
            <ellipse cx="50" cy="37.5" rx="3.5" ry="2.5" fill="#451A03" />
            <path d="M46 42 Q50 45 54 42" fill="none" stroke="#451A03" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="42" cy="33" r="2.6" fill="#1E293B" />
            <circle cx="58" cy="33" r="2.6" fill="#1E293B" />
            <circle cx="41" cy="32" r="0.9" fill="#FFFFFF" />
            <circle cx="57" cy="32" r="0.9" fill="#FFFFFF" />
          </g>
        </g>
      );

    case 'doll':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FDF2F8" />
          <ellipse cx="50" cy="86" rx="20" ry="4.5" fill="#9D174D" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Pigtails */}
            <circle cx="28" cy="27" r="9" fill="#92400E" />
            <circle cx="72" cy="27" r="9" fill="#92400E" />
            <circle cx="34" cy="24" r="3" fill="#EC4899" />
            <circle cx="66" cy="24" r="3" fill="#EC4899" />
            {/* Arms + cute pink dress + shoes */}
            <ellipse cx="32" cy="57" rx="5.5" ry="11" transform="rotate(24 32 57)" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.5" />
            <ellipse cx="68" cy="57" rx="5.5" ry="11" transform="rotate(-24 68 57)" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.5" />
            <rect x="41" y="71" width="6" height="12" rx="3" fill={`url(#${uid}-skin)`} />
            <rect x="53" y="71" width="6" height="12" rx="3" fill={`url(#${uid}-skin)`} />
            <ellipse cx="43" cy="83" rx="6" ry="3.5" fill="#EC4899" />
            <ellipse cx="57" cy="83" rx="6" ry="3.5" fill="#EC4899" />
            <polygon points="39,47 61,47 71,74 29,74" fill="#F472B6" stroke="#BE185D" strokeWidth="2.2" strokeLinejoin="round" />
            {/* Smiling face */}
            <circle cx="50" cy="31" r="16" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="2" />
            <path d="M35 28 Q38 14 50 15 Q62 14 65 28 Q56 21 50 24 Q44 21 35 28 Z" fill="#92400E" />
            <circle cx="44" cy="31" r="2.3" fill="#1E293B" />
            <circle cx="56" cy="31" r="2.3" fill="#1E293B" />
            <circle cx="40" cy="35" r="2.8" fill="#FB7185" opacity="0.45" />
            <circle cx="60" cy="35" r="2.8" fill="#FB7185" opacity="0.45" />
            <path d="M45 38 Q50 42 55 38" fill="none" stroke="#9F1239" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'blocks':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <ellipse cx="50" cy="84" rx="32" ry="5" fill="#0D2B6B" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Bottom left block A */}
            <rect x="18" y="49" width="30" height="30" rx="5" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
            <rect x="22" y="53" width="22" height="22" rx="3" fill="#FCA5A5" opacity="0.3" />
            <text x="33" y="70" textAnchor="middle" fontSize="18" fontWeight="800" fill="#FFFFFF">A</text>
            {/* Bottom right block B */}
            <rect x="52" y="49" width="30" height="30" rx="5" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
            <rect x="56" y="53" width="22" height="22" rx="3" fill="#BBF7D0" opacity="0.3" />
            <text x="67" y="70" textAnchor="middle" fontSize="18" fontWeight="800" fill="#FFFFFF">B</text>
            {/* Top center block C */}
            <rect x="35" y="17" width="30" height="30" rx="5" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" />
            <rect x="39" y="21" width="22" height="22" rx="3" fill="#BFDBFE" opacity="0.3" />
            <text x="50" y="38" textAnchor="middle" fontSize="18" fontWeight="800" fill="#FFFFFF">C</text>
          </g>
        </g>
      );

    case 'kite':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Waving tail + ribbons */}
            <path d="M52 70 Q68 80 56 88 Q46 94 58 96" fill="none" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
            <polygon points="56,77 65,75 63,82" fill="#F43F5E" />
            <polygon points="54,84 46,87 49,92" fill="#FACC15" />
            {/* Four-quadrant colorful kite */}
            <polygon points="50,12 50,41 21,41" fill="#EF4444" stroke="#1E293B" strokeWidth="2" />
            <polygon points="50,12 79,41 50,41" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
            <polygon points="21,41 50,41 50,71" fill="#3B82F6" stroke="#1E293B" strokeWidth="2" />
            <polygon points="50,41 79,41 50,71" fill="#22C55E" stroke="#1E293B" strokeWidth="2" />
          </g>
        </g>
      );

    case 'puzzle':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#F0FDF4" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* 4 interlocking puzzle pieces */}
            <path d="M20 20 H50 V31 A6 6 0 0 1 50 43 V50 H38 A6 6 0 0 0 28 50 H20 Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" />
            <path d="M50 20 H80 V50 H68 A6 6 0 0 1 58 50 H50 V43 A6 6 0 0 0 50 31 Z" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
            <path d="M20 50 H28 A6 6 0 0 1 38 50 H50 V61 A6 6 0 0 0 50 72 V80 H20 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
            <path d="M50 50 H58 A6 6 0 0 0 68 50 H80 V80 H50 V72 A6 6 0 0 1 50 61 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="2" />
          </g>
        </g>
      );

    case 'robot':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EEF2FF" />
          <ellipse cx="50" cy="87" rx="22" ry="4" fill="#1E293B" opacity="0.16" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Antenna */}
            <path d="M50 15 V24" stroke="#475569" strokeWidth="3.5" />
            <circle cx="50" cy="13" r="4" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
            {/* Head */}
            <rect x="30" y="24" width="40" height="26" rx="7" fill={`url(#${uid}-steel)`} stroke="#334155" strokeWidth="2.5" />
            <rect x="35" y="29" width="30" height="11" rx="4" fill="#0F172A" />
            <circle cx="43" cy="34.5" r="3" fill="#38BDF8" />
            <circle cx="57" cy="34.5" r="3" fill="#38BDF8" />
            <path d="M41 44 H59" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
            {/* Torso + arms + legs */}
            <rect x="20" y="54" width="9" height="18" rx="4" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
            <rect x="71" y="54" width="9" height="18" rx="4" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
            <rect x="32" y="52" width="36" height="25" rx="6" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="2.5" />
            <circle cx="50" cy="64" r="6" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
            <rect x="38" y="77" width="8" height="9" rx="2" fill="#475569" />
            <rect x="54" y="77" width="8" height="9" rx="2" fill="#475569" />
          </g>
        </g>
      );

    // ── VEHICLES ──────────────────────────────────────────────────────────────
    case 'car':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEF2F2" />
          <ellipse cx="50" cy="77" rx="36" ry="5" fill="#0F172A" opacity="0.16" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Car cabin */}
            <path d="M27 46 L37 29 H64 L75 46 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="32,45 40,33 50,33 50,45" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
            <polygon points="53,45 53,33 62,33 69,45" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
            {/* Car body */}
            <rect x="14" y="45" width="72" height="21" rx="8" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
            <circle cx="81" cy="54" r="3.5" fill="#FEF08A" />
            {/* Wheels */}
            <circle cx="31" cy="67" r="9.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
            <circle cx="31" cy="67" r="4.5" fill="#CBD5E1" />
            <circle cx="69" cy="67" r="9.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
            <circle cx="69" cy="67" r="4.5" fill="#CBD5E1" />
          </g>
        </g>
      );

    case 'bus':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <ellipse cx="50" cy="79" rx="37" ry="5" fill="#78350F" opacity="0.16" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Classic yellow school bus */}
            <rect x="13" y="29" width="74" height="40" rx="8" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
            {/* Windows row */}
            <rect x="19" y="36" width="13" height="14" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
            <rect x="36" y="36" width="13" height="14" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
            <rect x="53" y="36" width="13" height="14" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
            <rect x="70" y="36" width="11" height="23" rx="2" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
            {/* Stripe */}
            <rect x="13" y="55" width="56" height="4" fill="#1E293B" />
            {/* Wheels */}
            <circle cx="30" cy="70" r="9" fill="#1E293B" />
            <circle cx="30" cy="70" r="4" fill="#CBD5E1" />
            <circle cx="68" cy="70" r="9" fill="#1E293B" />
            <circle cx="68" cy="70" r="4" fill="#CBD5E1" />
          </g>
        </g>
      );

    case 'train':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          {/* Track */}
          <path d="M10 80 H90" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Steam cloud */}
            <circle cx="65" cy="21" r="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <circle cx="74" cy="18" r="7" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            {/* Smokestack */}
            <polygon points="56,30 68,30 65,44 59,44" fill="#334155" stroke="#0F172A" strokeWidth="2" />
            {/* Boiler + cab */}
            <rect x="20" y="29" width="24" height="39" rx="3" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
            <rect x="24" y="34" width="16" height="13" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
            <rect x="44" y="42" width="32" height="26" rx="4" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.5" />
            <polygon points="76,57 87,68 76,68" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
            {/* Train wheels */}
            <circle cx="31" cy="71" r="8.5" fill="#1E293B" />
            <circle cx="31" cy="71" r="3.5" fill="#FACC15" />
            <circle cx="53" cy="72" r="7.5" fill="#1E293B" />
            <circle cx="53" cy="72" r="3" fill="#CBD5E1" />
            <circle cx="70" cy="72" r="7.5" fill="#1E293B" />
            <circle cx="70" cy="72" r="3" fill="#CBD5E1" />
          </g>
        </g>
      );

    case 'bike':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#F0FDF4" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Spoked wheels */}
            <circle cx="27" cy="65" r="14" fill="none" stroke="#1E293B" strokeWidth="4" />
            <circle cx="27" cy="65" r="10" fill="none" stroke="#CBD5E1" strokeWidth="1.5" />
            <circle cx="73" cy="65" r="14" fill="none" stroke="#1E293B" strokeWidth="4" />
            <circle cx="73" cy="65" r="10" fill="none" stroke="#CBD5E1" strokeWidth="1.5" />
            {/* Frame */}
            <path d="M27 65 L44 41 H62 L73 65 M44 41 L50 65 H27 M62 41 L64 31 H72" fill="none" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            {/* Seat & front basket */}
            <path d="M38 39 H49" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
            <polygon points="69,36 82,36 80,46 71,46" fill="#F59E0B" stroke="#92400E" strokeWidth="1.8" />
          </g>
        </g>
      );

    case 'plane':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill={`url(#${uid}-sky)`} />
          <g filter={`url(#${uid}-shadow)`} transform="rotate(-12 50 50)">
            {/* Back wing */}
            <polygon points="44,44 62,22 71,22 57,44" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2" />
            {/* Tail fin */}
            <polygon points="15,47 22,29 31,47" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
            {/* Fuselage */}
            <path d="M16 48 Q52 40 84 49 Q87 53 81 56 Q50 59 16 53 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
            <path d="M68 46 Q78 46 82 50 L68 51 Z" fill="#38BDF8" />
            {/* Portholes */}
            <circle cx="38" cy="49" r="2.2" fill="#0284C7" />
            <circle cx="47" cy="49" r="2.2" fill="#0284C7" />
            <circle cx="56" cy="49" r="2.2" fill="#0284C7" />
            {/* Front wing */}
            <polygon points="39,52 57,74 47,74 30,52" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
          </g>
        </g>
      );

    case 'boat':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#E0F2FE" />
          {/* Gentle ocean waves */}
          <path d="M6 72 Q28 65 50 72 Q72 79 94 72 V90 Q94 96 86 96 H14 Q6 96 6 90 Z" fill="#0EA5E9" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Wooden hull */}
            <polygon points="18,60 82,60 72,76 28,76" fill="#B45309" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
            {/* Mast & vibrant sails */}
            <path d="M47 60 V16" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="47,19 77,55 47,55" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <polygon points="44,26 24,55 44,55" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          </g>
        </g>
      );

    // ── NATURE & WEATHER ──────────────────────────────────────────────────────
    case 'sun':
    case 'sunny':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill={`url(#${uid}-sky)`} />
          {word === 'sunny' && <path d="M4 78 Q50 64 96 78 V86 Q96 96 86 96 H14 Q4 96 4 86 Z" fill="#4ADE80" />}
          <g filter={`url(#${uid}-shadow)`}>
            <circle cx="50" cy={word === 'sunny' ? 43 : 50} r="28" fill="#FEF08A" opacity="0.45" />
            <path
              d={word === 'sunny'
                ? 'M50 11 V18 M50 68 V75 M18 43 H25 M75 43 H82 M27 20 L32 25 M68 61 L73 66 M73 20 L68 25 M32 61 L27 66'
                : 'M50 12 V20 M50 80 V88 M12 50 H20 M80 50 H88 M23 23 L29 29 M71 71 L77 77 M77 23 L71 29 M29 71 L23 77'}
              stroke="#F59E0B"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="50" cy={word === 'sunny' ? 43 : 50} r="20" fill={`url(#${uid}-gold)`} stroke="#CA8A04" strokeWidth="2" />
          </g>
        </g>
      );

    case 'moon':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#1E1B4B" />
          <circle cx="24" cy="27" r="2" fill="#FEF08A" />
          <circle cx="76" cy="24" r="2.5" fill="#FEF08A" />
          <circle cx="78" cy="68" r="2" fill="#FFFFFF" />
          <circle cx="26" cy="72" r="1.8" fill="#FFFFFF" />
          <g filter={`url(#${uid}-shadow)`}>
            <path
              d="M59 20 A29 29 0 1 0 80 65 A23 23 0 1 1 59 20 Z"
              fill="#FDE047"
              stroke="#CA8A04"
              strokeWidth="2"
            />
          </g>
        </g>
      );

    case 'tree':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFDF5" />
          <ellipse cx="50" cy="84" rx="24" ry="4.5" fill="#14532D" opacity="0.16" />
          <g filter={`url(#${uid}-shadow)`}>
            <path d="M43 52 H57 L61 83 H39 Z" fill="#92400E" stroke="#78350F" strokeWidth="2" />
            <circle cx="34" cy="46" r="17" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
            <circle cx="66" cy="46" r="17" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
            <circle cx="50" cy="31" r="20" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
            <circle cx="43" cy="37" r="13" fill="#22C55E" />
            <circle cx="58" cy="42" r="12" fill="#16A34A" />
          </g>
        </g>
      );

    case 'flower':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FDF2F8" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Green stem & leaves */}
            <path d="M50 48 V86" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
            <path d="M50 72 Q31 66 29 56 Q41 56 50 67 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
            <path d="M50 68 Q69 62 71 52 Q59 52 50 63 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
            {/* 6 symmetric petals */}
            <circle cx="50" cy="21" r="10" fill="#F472B6" stroke="#BE185D" strokeWidth="1.5" />
            <circle cx="67" cy="30" r="10" fill="#F472B6" stroke="#BE185D" strokeWidth="1.5" />
            <circle cx="67" cy="48" r="10" fill="#F472B6" stroke="#BE185D" strokeWidth="1.5" />
            <circle cx="50" cy="57" r="10" fill="#F472B6" stroke="#BE185D" strokeWidth="1.5" />
            <circle cx="33" cy="48" r="10" fill="#F472B6" stroke="#BE185D" strokeWidth="1.5" />
            <circle cx="33" cy="30" r="10" fill="#F472B6" stroke="#BE185D" strokeWidth="1.5" />
            <circle cx="50" cy="39" r="10.5" fill={`url(#${uid}-gold)`} stroke="#CA8A04" strokeWidth="2" />
          </g>
        </g>
      );

    case 'river':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFDF5" />
          {/* Green meadow hills + sky strip */}
          <rect x="4" y="4" width="92" height="30" rx="18" fill={`url(#${uid}-sky)`} />
          <path d="M4 32 H96 V86 Q96 96 86 96 H14 Q4 96 4 86 Z" fill="#4ADE80" />
          {/* Winding blue river */}
          <path
            d="M44 32 C32 46 66 56 48 70 C36 80 34 88 26 96 H62 C70 84 74 72 60 58 C48 46 58 38 56 32 Z"
            fill="#0EA5E9"
            stroke="#0284C7"
            strokeWidth="2"
          />
          <path d="M47 42 Q55 50 47 60 M52 72 Q46 80 42 88" fill="none" stroke="#BAE6FD" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'cloud':
    case 'cloudy':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill={`url(#${uid}-sky)`} />
          <g filter={`url(#${uid}-shadow)`}>
            {word === 'cloudy' && (
              <path d="M42 42 H82 A10 10 0 0 0 80 23 A13 13 0 0 0 56 20 A10 10 0 0 0 42 42 Z" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
            )}
            <path
              d="M21 67 H77 A14 14 0 0 0 75 40 A19 19 0 0 0 40 33 A15 15 0 0 0 21 67 Z"
              fill="#FFFFFF"
              stroke="#64748B"
              strokeWidth="2.5"
            />
          </g>
        </g>
      );

    case 'rainy':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#E2E8F0" />
          <g filter={`url(#${uid}-shadow)`}>
            <path d="M22 51 H78 A13 13 0 0 0 76 26 A17 17 0 0 0 43 21 A14 14 0 0 0 22 51 Z" fill="#94A3B8" stroke="#475569" strokeWidth="2.5" />
            <path d="M33 60 L29 70 M47 62 L43 72 M61 60 L57 70 M38 75 L34 85 M54 75 L50 85" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'windy':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFEFF" />
          <g filter={`url(#${uid}-shadow)`}>
            <path d="M16 36 H62 A9 9 0 1 0 55 21" fill="none" stroke="#0EA5E9" strokeWidth="5" strokeLinecap="round" />
            <path d="M12 53 H75 A9 9 0 1 1 68 69" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
            <path d="M22 71 H50" fill="none" stroke="#0284C7" strokeWidth="4.5" strokeLinecap="round" />
            {/* Flying leaf */}
            <path d="M72 28 Q83 22 86 33 Q76 39 72 28 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'snowy':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#E0F2FE" />
          <path d="M4 78 Q50 66 96 78 V86 Q96 96 86 96 H14 Q4 96 4 86 Z" fill="#FFFFFF" />
          <g filter={`url(#${uid}-shadow)`}>
            <path d="M22 48 H78 A13 13 0 0 0 76 23 A17 17 0 0 0 43 19 A14 14 0 0 0 22 48 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
            {/* True 6-arm geometric snowflakes */}
            {[
              { x: 32, y: 63 },
              { x: 52, y: 69 },
              { x: 69, y: 61 },
            ].map((s, idx) => (
              <g key={idx} transform={`translate(${s.x}, ${s.y})`}>
                <path d="M0 -7 V7 M-6 -3.5 L6 3.5 M6 -3.5 L-6 3.5" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
              </g>
            ))}
          </g>
        </g>
      );

    case 'hot':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF7ED" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Warm blazing sun */}
            <circle cx="34" cy="36" r="15" fill="#FACC15" stroke="#EA580C" strokeWidth="2" />
            <path d="M34 15 V19 M34 53 V57 M13 36 H17 M51 36 H55 M20 22 L23 25 M45 47 L48 50 M48 22 L45 25 M23 47 L20 50" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
            {/* High-temperature red thermometer */}
            <rect x="63" y="18" width="12" height="46" rx="6" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" />
            <circle cx="69" cy="70" r="11" fill="#EF4444" stroke="#475569" strokeWidth="2.5" />
            <rect x="66" y="25" width="6" height="44" rx="3" fill="#EF4444" />
          </g>
        </g>
      );

    // ── PLACES ────────────────────────────────────────────────────────────────
    case 'park':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill={`url(#${uid}-sky)`} />
          <path d="M4 62 H96 V86 Q96 96 86 96 H14 Q4 96 4 86 Z" fill="#4ADE80" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Tree */}
            <rect x="23" y="47" width="8" height="22" fill="#92400E" />
            <circle cx="27" cy="37" r="16" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
            {/* Playground slide */}
            <path d="M51 35 V69 M61 35 V69" stroke="#1D4ED8" strokeWidth="3" />
            <path d="M55 37 Q67 62 84 68" fill="none" stroke="#EF4444" strokeWidth="7" strokeLinecap="round" />
            {/* Wooden bench */}
            <rect x="20" y="72" width="28" height="6" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
            <path d="M24 78 V84 M44 78 V84" stroke="#78350F" strokeWidth="2.5" />
          </g>
        </g>
      );

    case 'school':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <path d="M4 76 H96 V86 Q96 96 86 96 H14 Q4 96 4 86 Z" fill="#86EFAC" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* School building */}
            <rect x="18" y="44" width="64" height="36" rx="3" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.2" />
            <polygon points="14,45 50,24 86,45" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
            {/* Bell clock gable */}
            <circle cx="50" cy="36" r="6" fill="#FFFFFF" stroke="#0D2B6B" strokeWidth="2" />
            <path d="M50 32 V36 H53" fill="none" stroke="#0D2B6B" strokeWidth="1.5" strokeLinecap="round" />
            {/* Double entrance doors */}
            <rect x="41" y="57" width="18" height="23" rx="2" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
            <path d="M50 57 V80" stroke="#93C5FD" strokeWidth="1.5" />
            {/* Windows */}
            <rect x="24" y="54" width="11" height="12" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
            <rect x="65" y="54" width="11" height="12" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
            {/* Flag */}
            <path d="M50 24 V12" stroke="#475569" strokeWidth="2" />
            <polygon points="50,12 63,16 50,20" fill="#FACC15" />
          </g>
        </g>
      );

    case 'zoo':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill={`url(#${uid}-sky)`} />
          <path d="M4 68 H96 V86 Q96 96 86 96 H14 Q4 96 4 86 Z" fill="#4ADE80" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Zoo gate pillars + ZOO banner */}
            <rect x="20" y="34" width="10" height="44" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="2" />
            <rect x="70" y="34" width="10" height="44" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="2" />
            <path d="M18 35 Q50 18 82 35" fill="none" stroke="#92400E" strokeWidth="7" strokeLinecap="round" />
            <rect x="34" y="21" width="32" height="14" rx="4" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
            <text x="50" y="32" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0D2B6B">ZOO</text>
            {/* Friendly giraffe peeking inside */}
            <rect x="46" y="46" width="8" height="28" rx="3" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" />
            <ellipse cx="52" cy="44" rx="8" ry="6" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" />
            <circle cx="54" cy="43" r="1.5" fill="#1E293B" />
          </g>
        </g>
      );

    case 'shop':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF7ED" />
          <g filter={`url(#${uid}-shadow)`}>
            <rect x="18" y="38" width="64" height="44" rx="3" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.2" />
            {/* Red & white striped awning */}
            <polygon points="13,38 87,38 83,24 17,24" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
            <rect x="27" y="24" width="11" height="14" fill="#FFFFFF" />
            <rect x="49" y="24" width="11" height="14" fill="#FFFFFF" />
            <rect x="70" y="24" width="10" height="14" fill="#FFFFFF" />
            {/* Display window + shop door */}
            <rect x="24" y="46" width="28" height="22" rx="3" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
            <rect x="58" y="46" width="17" height="36" rx="2" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" />
            <circle cx="62" cy="64" r="1.8" fill="#FACC15" />
          </g>
        </g>
      );

    case 'beach':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill={`url(#${uid}-sky)`} />
          {/* Sun */}
          <circle cx="75" cy="24" r="9" fill="#FACC15" />
          {/* Ocean & golden sand */}
          <rect x="4" y="54" width="92" height="20" fill="#0EA5E9" />
          <path d="M4 66 Q45 58 96 68 V86 Q96 96 86 96 H14 Q4 96 4 86 Z" fill="#FDE047" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Beach umbrella */}
            <path d="M36 74 L43 38" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
            <path d="M18 45 Q44 21 66 47 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
            <path d="M34 45 Q44 24 52 46 Z" fill="#FFFFFF" />
          </g>
        </g>
      );

    case 'cold':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#E0F2FE" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Blue thermometer showing low temperature */}
            <rect x="43" y="16" width="14" height="48" rx="7" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
            <circle cx="50" cy="70" r="13" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.5" />
            <rect x="47" y="52" width="6" height="14" rx="3" fill="#0EA5E9" />
            <circle cx="46" cy="66" r="3" fill="#BAE6FD" opacity="0.8" />
            {/* Crisp snowflake sparkles */}
            <g stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round">
              <path d="M24 28 V42 M17 35 H31 M19 30 L29 40 M29 30 L19 40" />
              <path d="M76 24 V36 M70 30 H82 M72 26 L80 34 M80 26 L72 34" />
            </g>
            <circle cx="26" cy="62" r="3" fill="#7DD3FC" />
            <circle cx="76" cy="58" r="3.5" fill="#7DD3FC" />
          </g>
        </g>
      );

    // ── POSITIONS (IN, ON, UNDER, NEAR, NEXT TO, BEHIND) ──────────────────────
    case 'in':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Open cardboard box with red ball sitting clearly INSIDE */}
            <rect x="23" y="42" width="54" height="38" rx="4" fill="#FDE68A" stroke="#B45309" strokeWidth="2.2" />
            <circle cx="50" cy="43" r="14" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
            <circle cx="45" cy="38" r="3.5" fill="#FCA5A5" opacity="0.85" />
            <rect x="23" y="49" width="54" height="31" rx="3" fill="#F59E0B" stroke="#B45309" strokeWidth="2.2" />
            <path d="M23 49 L14 39 L40 39 L48 49" fill="#D97706" stroke="#B45309" strokeWidth="1.8" />
            <path d="M77 49 L86 39 L60 39 L52 49" fill="#D97706" stroke="#B45309" strokeWidth="1.8" />
          </g>
        </g>
      );

    case 'on':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFDF5" />
          <g filter={`url(#${uid}-shadow)`}>
            <rect x="22" y="49" width="56" height="33" rx="4" fill="#F59E0B" stroke="#B45309" strokeWidth="2.2" />
            <path d="M22 57 H78" stroke="#D97706" strokeWidth="2" />
            {/* Red ball resting cleanly ON TOP of the box */}
            <circle cx="50" cy="35" r="14" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
            <circle cx="45" cy="30" r="3.5" fill="#FCA5A5" opacity="0.85" />
          </g>
        </g>
      );

    case 'under':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEF3C7" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Wooden table above, red ball clearly UNDER it */}
            <rect x="14" y="34" width="72" height="10" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="2" />
            <rect x="21" y="44" width="8" height="36" rx="2" fill="#92400E" />
            <rect x="71" y="44" width="8" height="36" rx="2" fill="#92400E" />
            <circle cx="50" cy="68" r="13" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
            <circle cx="45" cy="63" r="3.2" fill="#FCA5A5" opacity="0.85" />
          </g>
        </g>
      );

    case 'near':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Box on left, ball nearby on right with gentle proximity dashed line */}
            <rect x="14" y="44" width="32" height="34" rx="4" fill="#F59E0B" stroke="#B45309" strokeWidth="2.2" />
            <path d="M49 65 H61" stroke="#2563EB" strokeWidth="2.5" strokeDasharray="3 3" strokeLinecap="round" />
            <circle cx="74" cy="65" r="13" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
            <circle cx="69" cy="60" r="3.2" fill="#FCA5A5" opacity="0.85" />
          </g>
        </g>
      );

    case 'next to':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#F5F3FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Box and ball side-by-side touching closely */}
            <rect x="19" y="42" width="34" height="36" rx="4" fill="#F59E0B" stroke="#B45309" strokeWidth="2.2" />
            <circle cx="67" cy="64" r="14" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.2" />
            <circle cx="62" cy="59" r="3.2" fill="#BAE6FD" opacity="0.85" />
          </g>
        </g>
      );

    case 'behind':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF1F2" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Red ball peeking out from BEHIND the box */}
            <circle cx="62" cy="40" r="15" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
            <circle cx="57" cy="35" r="3.2" fill="#FCA5A5" opacity="0.85" />
            <rect x="20" y="42" width="48" height="38" rx="4" fill="#F59E0B" stroke="#B45309" strokeWidth="2.4" />
            <path d="M20 52 H68" stroke="#D97706" strokeWidth="2" />
          </g>
        </g>
      );

    // ── DAYS OF THE WEEK ──────────────────────────────────────────────────────
    case 'monday':
    case 'tuesday':
    case 'wednesday':
    case 'thursday':
    case 'friday':
    case 'saturday':
    case 'sunday': {
      const dayMeta: Record<string, { short: string; color: string; num: string }> = {
        monday: { short: 'MON', color: '#2563EB', num: '1' },
        tuesday: { short: 'TUE', color: '#7C3AED', num: '2' },
        wednesday: { short: 'WED', color: '#0891B2', num: '3' },
        thursday: { short: 'THU', color: '#059669', num: '4' },
        friday: { short: 'FRI', color: '#EA580C', num: '5' },
        saturday: { short: 'SAT', color: '#DB2777', num: '6' },
        sunday: { short: 'SUN', color: '#DC2626', num: '7' },
      };
      const meta = dayMeta[word];
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#F8FAFC" />
          <g filter={`url(#${uid}-shadow)`}>
            <rect x="17" y="21" width="66" height="62" rx="9" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.2" />
            <path d="M17 30 Q17 21 26 21 H74 Q83 21 83 30 V42 H17 Z" fill={meta.color} />
            {/* Calendar binder rings */}
            <rect x="31" y="13" width="6" height="14" rx="3" fill="#475569" />
            <rect x="63" y="13" width="6" height="14" rx="3" fill="#475569" />
            <text x="50" y="36" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">{meta.short}</text>
            <text x="50" y="71" textAnchor="middle" fontSize="29" fontWeight="900" fill="#0D2B6B">{meta.num}</text>
          </g>
        </g>
      );
    }

    default:
      return null;
  }
}
