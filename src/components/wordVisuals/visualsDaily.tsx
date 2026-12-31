import type { ReactNode } from 'react';

export function renderDailyObjectVisual(word: string, uid: string): ReactNode | null {
  switch (word) {
    // ── FOOD ──────────────────────────────────────────────────────────────────
    case 'apple':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF3F3" />
          <ellipse cx="50" cy="84" rx="24" ry="5" fill="#7F1D1D" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            <path
              d="M50 31 C34 21 19 36 24 60 C28 80 43 83 50 77 C57 83 72 80 76 60 C81 36 66 21 50 31 Z"
              fill="#EF4444"
              stroke="#B91C1C"
              strokeWidth="2.5"
            />
            <ellipse cx="38" cy="46" rx="7" ry="12" transform="rotate(-18 38 46)" fill="#FCA5A5" opacity="0.55" />
            <circle cx="34" cy="39" r="3" fill="#FFFFFF" opacity="0.7" />
            <path d="M50 31 Q47 19 54 12" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
            <path d="M53 21 Q69 10 76 20 Q67 30 53 24 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
            <path d="M55 21 Q65 18 71 20" fill="none" stroke="#86EFAC" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'banana':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <ellipse cx="52" cy="82" rx="26" ry="5" fill="#854D0E" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            <path
              d="M23 23 C25 56 48 76 80 71 C86 69 86 60 79 58 C57 60 39 45 35 20 C33 15 24 16 23 23 Z"
              fill="#FACC15"
              stroke="#CA8A04"
              strokeWidth="2.5"
            />
            <path d="M30 33 C37 52 53 63 72 63" fill="none" stroke="#FEF9C3" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M23 19 L28 13 L33 18" fill="#78350F" />
            <circle cx="82" cy="65" r="3" fill="#78350F" />
          </g>
        </g>
      );

    case 'orange':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF7ED" />
          <ellipse cx="50" cy="84" rx="24" ry="5" fill="#9A3412" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            <circle cx="50" cy="54" r="28" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" />
            <circle cx="40" cy="43" r="10" fill="#FED7AA" opacity="0.45" />
            <circle cx="35" cy="39" r="3.5" fill="#FFFFFF" opacity="0.65" />
            <circle cx="62" cy="50" r="1.5" fill="#C2410C" opacity="0.45" />
            <circle cx="56" cy="62" r="1.5" fill="#C2410C" opacity="0.45" />
            <circle cx="42" cy="64" r="1.5" fill="#C2410C" opacity="0.45" />
            <circle cx="66" cy="60" r="1.5" fill="#C2410C" opacity="0.45" />
            <path d="M50 26 Q49 16 54 13" fill="none" stroke="#166534" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M52 21 Q69 11 76 20 Q67 30 52 24 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          </g>
        </g>
      );

    case 'egg':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <ellipse cx="50" cy="84" rx="22" ry="5" fill="#64748B" opacity="0.15" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Real warm egg resting in cute sky-blue egg cup */}
            <path
              d="M50 15 C36 15 28 36 29 53 C30 66 39 74 50 74 C61 74 70 66 71 53 C72 36 64 15 50 15 Z"
              fill="#FFFDF5"
              stroke="#D6CFC2"
              strokeWidth="2.5"
            />
            <ellipse cx="42" cy="36" rx="5" ry="11" transform="rotate(-12 42 36)" fill="#FFFFFF" opacity="0.9" />
            {/* Pastel blue ceramic egg cup */}
            <path d="M30 56 H70 L64 78 H36 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
            <path d="M35 78 H65 L69 84 H31 Z" fill="#0EA5E9" stroke="#0284C7" strokeWidth="2" />
          </g>
        </g>
      );

    case 'bread':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEF3C7" />
          <ellipse cx="50" cy="82" rx="30" ry="5" fill="#78350F" opacity="0.15" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Warm artisan loaf */}
            <path
              d="M17 50 C17 30 33 22 51 22 C69 22 83 32 83 50 L80 73 H20 Z"
              fill="#D97706"
              stroke="#92400E"
              strokeWidth="2.5"
            />
            <path d="M27 38 Q39 30 47 41 M45 35 Q58 28 66 40 M63 38 Q71 34 76 43" fill="none" stroke="#FEF3C7" strokeWidth="3.5" strokeLinecap="round" />
            {/* Cut slice in front */}
            <path
              d="M48 48 C48 39 58 35 66 35 C75 35 83 39 83 48 V75 H48 Z"
              fill="#FDE68A"
              stroke="#B45309"
              strokeWidth="2.5"
            />
            <circle cx="60" cy="57" r="1.8" fill="#D97706" opacity="0.4" />
            <circle cx="71" cy="63" r="1.5" fill="#D97706" opacity="0.4" />
          </g>
        </g>
      );

    case 'cheese':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <ellipse cx="50" cy="82" rx="30" ry="5" fill="#854D0E" opacity="0.15" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Top wedge */}
            <polygon points="16,52 49,25 84,42 52,55" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.5" />
            {/* Front cheese face */}
            <polygon points="16,52 84,42 84,74 16,74" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
            <circle cx="34" cy="61" r="6" fill="#CA8A04" opacity="0.55" />
            <circle cx="56" cy="56" r="7" fill="#CA8A04" opacity="0.55" />
            <circle cx="71" cy="66" r="4.5" fill="#CA8A04" opacity="0.55" />
            <circle cx="48" cy="40" r="3.5" fill="#CA8A04" opacity="0.45" />
          </g>
        </g>
      );

    // ── DRINKS ────────────────────────────────────────────────────────────────
    case 'milk':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <ellipse cx="50" cy="85" rx="26" ry="5" fill="#1E3A8A" opacity="0.12" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Milk carton behind */}
            <polygon points="24,31 54,31 58,80 20,80" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
            <polygon points="24,31 32,17 46,17 54,31" fill="#60A5FA" stroke="#2563EB" strokeWidth="2.5" />
            <rect x="25" y="48" width="28" height="16" fill="#93C5FD" />
            {/* Tall glass of creamy milk */}
            <polygon points="50,42 78,42 73,82 55,82" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.5" />
            <ellipse cx="64" cy="48" rx="12" ry="3.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
            <path d="M55 52 L57 77" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'water':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFEFF" />
          <ellipse cx="50" cy="85" rx="22" ry="5" fill="#0369A1" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Clear glass */}
            <polygon points="28,22 72,22 65,81 35,81" fill={`url(#${uid}-glass)`} stroke="#0284C7" strokeWidth="2.5" />
            {/* Pure blue water inside */}
            <polygon points="31,38 69,38 64,79 36,79" fill="#38BDF8" opacity="0.78" />
            <ellipse cx="50" cy="38" rx="19" ry="4.5" fill="#7DD3FC" stroke="#0284C7" strokeWidth="1.5" />
            <path d="M36 44 L39 74" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
            {/* Fresh water droplet */}
            <path d="M77 16 C73 23 69 27 69 32 A8 8 0 0 0 85 32 C85 27 81 23 77 16 Z" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2" />
          </g>
        </g>
      );

    case 'juice':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF7ED" />
          <ellipse cx="50" cy="85" rx="22" ry="5" fill="#9A3412" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Orange slice on rim */}
            <circle cx="69" cy="29" r="11" fill="#F97316" stroke="#C2410C" strokeWidth="2" />
            <circle cx="69" cy="29" r="7.5" fill="#FDBA74" />
            {/* Straw */}
            <path d="M40 38 L31 14 L22 14" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            {/* Glass with bright orange juice */}
            <polygon points="30,30 70,30 64,81 36,81" fill="#FFF7ED" stroke="#CBD5E1" strokeWidth="2.5" />
            <polygon points="33,40 67,40 63,79 37,79" fill="#FB923C" />
            <ellipse cx="50" cy="40" rx="17" ry="4" fill="#FDBA74" />
            <path d="M38 45 L40 73" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
          </g>
        </g>
      );

    case 'tea':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEF3C7" />
          <ellipse cx="50" cy="82" rx="29" ry="6" fill="#78350F" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Steam */}
            <path d="M38 28 Q43 20 38 14 M50 26 Q55 18 50 12 M62 28 Q67 20 62 14" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
            {/* Saucer */}
            <ellipse cx="48" cy="75" rx="30" ry="7" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.5" />
            {/* Teacup + handle */}
            <path d="M68 46 Q82 46 82 57 Q82 66 66 66" fill="none" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
            <path d="M24 38 H72 Q70 72 48 72 Q26 72 24 38 Z" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.5" />
            <ellipse cx="48" cy="39" rx="22" ry="5.5" fill="#D97706" stroke="#B45309" strokeWidth="1.5" />
            {/* Tea bag tag */}
            <path d="M34 40 V58" stroke="#92400E" strokeWidth="1.5" />
            <rect x="29" y="54" width="10" height="10" rx="2" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'lemonade':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <ellipse cx="50" cy="85" rx="22" ry="5" fill="#854D0E" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Lemon slice on rim */}
            <circle cx="30" cy="29" r="11" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
            <circle cx="30" cy="29" r="7.5" fill="#FEF08A" />
            {/* Striped straw */}
            <path d="M58 38 L69 13 L77 15" fill="none" stroke="#F43F5E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            {/* Tall frosted glass */}
            <polygon points="30,30 70,30 64,81 36,81" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="2.5" />
            <polygon points="33,41 67,41 63,79 37,79" fill="#FDE047" />
            {/* Ice cubes */}
            <rect x="39" y="44" width="11" height="11" rx="2" transform="rotate(-12 44 49)" fill="#FFFFFF" opacity="0.72" />
            <rect x="51" y="48" width="10" height="10" rx="2" transform="rotate(14 56 53)" fill="#FFFFFF" opacity="0.72" />
          </g>
        </g>
      );

    case 'smoothie':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FDF2F8" />
          <ellipse cx="50" cy="86" rx="22" ry="5" fill="#9D174D" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Straw */}
            <path d="M52 25 L62 10 L71 12" fill="none" stroke="#14B8A6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            {/* Pink berry smoothie cup */}
            <polygon points="29,34 71,34 65,82 35,82" fill="#F472B6" stroke="#BE185D" strokeWidth="2.5" />
            {/* Frothy dome top */}
            <path d="M27 34 Q50 18 73 34 Z" fill="#FCE7F3" stroke="#BE185D" strokeWidth="2" />
            {/* Strawberry on rim */}
            <path d="M62 24 C57 24 55 31 62 38 C69 31 67 24 62 24 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
            <path d="M58 24 L62 21 L66 24" fill="#22C55E" />
            <path d="M37 42 L40 74" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
          </g>
        </g>
      );

    // ── SCHOOL ────────────────────────────────────────────────────────────────
    case 'book':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <ellipse cx="50" cy="82" rx="30" ry="5" fill="#1E3A8A" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Back blue cover */}
            <rect x="14" y="25" width="72" height="50" rx="5" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.5" />
            {/* Open white pages */}
            <path d="M18 27 Q35 23 50 28 V72 Q35 67 18 72 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <path d="M82 27 Q65 23 50 28 V72 Q65 67 82 72 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
            {/* Lines + colorful illustration inside book */}
            <path d="M24 38 H42 M24 46 H42 M24 54 H38" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="57" y="36" width="18" height="14" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
            <circle cx="66" cy="43" r="4" fill="#FACC15" />
            <path d="M57 58 H75" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
            {/* Red bookmark ribbon */}
            <path d="M47 28 V80 L50 76 L53 80 V28 Z" fill="#EF4444" />
          </g>
        </g>
      );

    case 'pen':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EEF2FF" />
          <g filter={`url(#${uid}-shadow)`} transform="rotate(-42 50 50)">
            {/* Silver nib */}
            <polygon points="15,50 29,43 29,57" fill={`url(#${uid}-steel)`} stroke="#334155" strokeWidth="2" />
            <circle cx="15" cy="50" r="2" fill="#1E293B" />
            {/* Glossy blue pen body */}
            <rect x="29" y="42" width="50" height="16" rx="4" fill="#4F46E5" stroke="#312E81" strokeWidth="2.5" />
            <rect x="33" y="45" width="42" height="4" rx="2" fill="#A5B4FC" opacity="0.65" />
            {/* Metallic silver clip + clicker */}
            <rect x="52" y="39" width="24" height="4" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
            <rect x="79" y="45" width="7" height="10" rx="2" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
          </g>
        </g>
      );

    case 'pencil':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <g filter={`url(#${uid}-shadow)`} transform="rotate(-42 50 50)">
            {/* Wood tip + graphite */}
            <polygon points="13,50 28,42 28,58" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
            <polygon points="13,50 20,46 20,54" fill="#1E293B" />
            {/* Classic yellow body */}
            <rect x="28" y="42" width="42" height="16" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
            <path d="M28 50 H70" stroke="#EAB308" strokeWidth="2" />
            {/* Metal ferrule */}
            <rect x="70" y="42" width="7" height="16" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
            {/* Pink eraser */}
            <rect x="77" y="42" width="9" height="16" rx="3" fill="#F472B6" stroke="#BE185D" strokeWidth="2" />
          </g>
        </g>
      );

    case 'bag':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FDF2F8" />
          <ellipse cx="50" cy="85" rx="25" ry="5" fill="#831843" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Top handle */}
            <path d="M39 27 V21 Q50 13 61 21 V27" fill="none" stroke="#9D174D" strokeWidth="4.5" strokeLinecap="round" />
            {/* Side pockets */}
            <rect x="21" y="50" width="9" height="24" rx="4" fill="#DB2777" stroke="#831843" strokeWidth="2" />
            <rect x="70" y="50" width="9" height="24" rx="4" fill="#DB2777" stroke="#831843" strokeWidth="2" />
            {/* Main backpack body */}
            <rect x="26" y="27" width="48" height="54" rx="14" fill="#EC4899" stroke="#831843" strokeWidth="2.5" />
            {/* Top flap seam */}
            <path d="M27 42 Q50 49 73 42" fill="none" stroke="#9D174D" strokeWidth="2.5" />
            {/* Front zipper pouch */}
            <rect x="33" y="51" width="34" height="22" rx="7" fill="#FBCFE8" stroke="#9D174D" strokeWidth="2" />
            <path d="M37 58 H63" stroke="#9D174D" strokeWidth="2" strokeLinecap="round" />
            <circle cx="50" cy="58" r="2.5" fill="#FACC15" stroke="#92400E" strokeWidth="1" />
          </g>
        </g>
      );

    case 'desk':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEF3C7" />
          <ellipse cx="50" cy="83" rx="33" ry="5" fill="#78350F" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Metal desk legs */}
            <path d="M25 50 V80 M75 50 V80 M31 50 V75 M69 50 V75" stroke="#475569" strokeWidth="4.5" strokeLinecap="round" />
            {/* Wooden cubby drawer */}
            <rect x="23" y="46" width="54" height="14" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="2" />
            {/* Perspective wooden desk top */}
            <polygon points="15,44 26,31 74,31 85,44" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />
            <rect x="15" y="44" width="70" height="5" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="2" />
            {/* Notebook + pencil on top */}
            <polygon points="33,39 39,33 55,33 51,39" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
            <path d="M60 38 L70 35" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      );

    // ── HOME ──────────────────────────────────────────────────────────────────
    case 'house':
    case 'home':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <path d="M4 76 H96 V86 Q96 96 86 96 H14 Q4 96 4 86 Z" fill="#86EFAC" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Chimney */}
            <rect x="64" y="20" width="10" height="18" rx="2" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="2" />
            {/* Walls */}
            <rect x="23" y="45" width="54" height="36" rx="3" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
            {/* Roof */}
            <polygon points="14,47 50,17 86,47" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" strokeLinejoin="round" />
            {/* Door */}
            <rect x="43" y="54" width="14" height="27" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="2" />
            <circle cx="53" cy="68" r="1.8" fill="#FACC15" />
            {/* Two windows */}
            <rect x="27" y="54" width="11" height="11" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
            <rect x="62" y="54" width="11" height="11" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
          </g>
        </g>
      );

    case 'door':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEF3C7" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Doorframe */}
            <rect x="26" y="13" width="48" height="72" rx="4" fill="#92400E" stroke="#78350F" strokeWidth="2.5" />
            {/* Wooden door */}
            <rect x="31" y="18" width="38" height="67" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="2" />
            {/* Carved panels */}
            <rect x="37" y="24" width="26" height="20" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
            <rect x="37" y="51" width="26" height="25" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
            {/* Brass knob */}
            <circle cx="63" cy="49" r="3.5" fill="#FACC15" stroke="#92400E" strokeWidth="1.5" />
            {/* Welcome mat */}
            <polygon points="24,85 76,85 81,91 19,91" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'window':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Sky view inside */}
            <rect x="20" y="18" width="60" height="62" rx="4" fill={`url(#${uid}-sky)`} stroke="#92400E" strokeWidth="4" />
            <circle cx="64" cy="31" r="6" fill="#FACC15" />
            <path d="M28 45 H46 A6 6 0 0 0 44 35 A8 8 0 0 0 30 34 A6 6 0 0 0 28 45 Z" fill="#FFFFFF" />
            {/* Wooden mullions */}
            <path d="M50 18 V80 M20 49 H80" stroke="#92400E" strokeWidth="3.5" />
            {/* Soft curtains */}
            <path d="M20 18 H32 Q27 48 22 76 H20 Z" fill="#F472B6" opacity="0.85" />
            <path d="M80 18 H68 Q73 48 78 76 H80 Z" fill="#F472B6" opacity="0.85" />
            {/* Windowsill */}
            <rect x="14" y="78" width="72" height="7" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          </g>
        </g>
      );

    case 'bed':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#F3E8FF" />
          <ellipse cx="50" cy="81" rx="36" ry="5" fill="#4C1D95" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Headboard & footboard */}
            <rect x="14" y="29" width="8" height="48" rx="3" fill="#92400E" stroke="#78350F" strokeWidth="2" />
            <rect x="78" y="46" width="8" height="31" rx="3" fill="#92400E" stroke="#78350F" strokeWidth="2" />
            {/* Mattress base */}
            <rect x="20" y="54" width="60" height="16" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            {/* Fluffy pillow */}
            <rect x="22" y="40" width="21" height="14" rx="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
            {/* Cozy purple quilted blanket */}
            <path d="M40 48 H80 V70 H40 Z" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="2" />
            <path d="M40 48 V70" stroke="#DDD6FE" strokeWidth="5" />
            {/* Bed frame */}
            <rect x="18" y="66" width="64" height="6" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          </g>
        </g>
      );

    case 'table':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEF3C7" />
          <ellipse cx="50" cy="83" rx="34" ry="5" fill="#78350F" opacity="0.15" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* 4 perspective wooden legs */}
            <rect x="21" y="49" width="6" height="31" rx="2" fill="#78350F" />
            <rect x="73" y="49" width="6" height="31" rx="2" fill="#78350F" />
            <rect x="31" y="49" width="5" height="24" rx="2" fill="#92400E" />
            <rect x="64" y="49" width="5" height="24" rx="2" fill="#92400E" />
            {/* Tabletop */}
            <polygon points="13,44 26,30 74,30 87,44" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="13" y="44" width="74" height="7" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="2" />
            {/* Small fruit bowl on table */}
            <path d="M40 35 H60 Q58 41 50 41 Q42 41 40 35 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
            <circle cx="47" cy="33" r="3.5" fill="#EF4444" />
            <circle cx="53" cy="33" r="3.5" fill="#FACC15" />
          </g>
        </g>
      );

    case 'chair':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEF3C7" />
          <ellipse cx="50" cy="84" rx="24" ry="5" fill="#78350F" opacity="0.15" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Backrest slats */}
            <rect x="31" y="17" width="6" height="36" rx="2" fill="#92400E" />
            <rect x="63" y="17" width="6" height="36" rx="2" fill="#92400E" />
            <rect x="31" y="19" width="38" height="9" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="2" />
            <rect x="31" y="33" width="38" height="7" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="2" />
            {/* 4 chair legs */}
            <rect x="31" y="56" width="5.5" height="23" rx="2" fill="#78350F" />
            <rect x="63.5" y="56" width="5.5" height="23" rx="2" fill="#78350F" />
            <rect x="25" y="59" width="6" height="25" rx="2" fill="#92400E" />
            <rect x="69" y="59" width="6" height="25" rx="2" fill="#92400E" />
            {/* Perspective wooden seat */}
            <polygon points="24,57 32,48 68,48 76,57" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="24" y="57" width="52" height="5" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="2" />
          </g>
        </g>
      );

    // ── EVERYDAY OBJECTS ──────────────────────────────────────────────────────
    case 'cup':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFEFF" />
          <ellipse cx="48" cy="81" rx="26" ry="5" fill="#0369A1" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            <ellipse cx="47" cy="75" rx="27" ry="6" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
            <path d="M68 41 Q83 41 83 53 Q83 65 66 65" fill="none" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
            <path d="M24 35 H69 V58 Q69 74 46.5 74 Q24 74 24 58 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
            <ellipse cx="46.5" cy="35" rx="22.5" ry="5.5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
            <path d="M31 44 V61" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
          </g>
        </g>
      );

    case 'spoon':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#F1F5F9" />
          <g filter={`url(#${uid}-shadow)`} transform="rotate(32 50 50)">
            {/* Bowl of metallic spoon */}
            <ellipse cx="50" cy="27" rx="14" ry="18" fill={`url(#${uid}-steel)`} stroke="#475569" strokeWidth="2.5" />
            <ellipse cx="47" cy="26" rx="7" ry="11" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
            <path d="M44 21 Q43 28 46 33" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            {/* Sculpted handle */}
            <path d="M46 44 L45 84 Q50 88 55 84 L54 44 Z" fill={`url(#${uid}-steel)`} stroke="#475569" strokeWidth="2.5" />
          </g>
        </g>
      );

    case 'key':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <g filter={`url(#${uid}-shadow)`} transform="rotate(-28 50 50)">
            {/* Ornate golden key head */}
            <circle cx="30" cy="50" r="15" fill={`url(#${uid}-gold)`} stroke="#92400E" strokeWidth="2.5" />
            <circle cx="30" cy="50" r="6" fill="#FEFCE8" stroke="#92400E" strokeWidth="2" />
            {/* Shaft + notched teeth */}
            <rect x="44" y="46" width="39" height="8" rx="3" fill={`url(#${uid}-gold)`} stroke="#92400E" strokeWidth="2.5" />
            <rect x="63" y="54" width="6" height="10" rx="1.5" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
            <rect x="74" y="54" width="6" height="13" rx="1.5" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
          </g>
        </g>
      );

    case 'clock':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <ellipse cx="50" cy="84" rx="24" ry="5" fill="#0D2B6B" opacity="0.14" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Twin bells + legs */}
            <path d="M22 30 A10 10 0 0 1 35 19 Z" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
            <path d="M78 30 A10 10 0 0 0 65 19 Z" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
            <path d="M32 76 L26 83 M68 76 L74 83" stroke="#0D2B6B" strokeWidth="4" strokeLinecap="round" />
            {/* Clock body */}
            <circle cx="50" cy="52" r="29" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
            <circle cx="50" cy="52" r="23" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
            {/* Hour tick dots */}
            <circle cx="50" cy="33" r="1.8" fill="#0D2B6B" />
            <circle cx="69" cy="52" r="1.8" fill="#0D2B6B" />
            <circle cx="50" cy="71" r="1.8" fill="#0D2B6B" />
            <circle cx="31" cy="52" r="1.8" fill="#0D2B6B" />
            {/* Hands showing 3:00 */}
            <path d="M50 37 V52 H62" fill="none" stroke="#0D2B6B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="50" cy="52" r="3" fill="#EF4444" />
          </g>
        </g>
      );

    case 'phone':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EEF2FF" />
          <ellipse cx="50" cy="86" rx="18" ry="4" fill="#0F172A" opacity="0.16" />
          <g filter={`url(#${uid}-shadow)`}>
            <rect x="30" y="13" width="40" height="71" rx="9" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
            <rect x="34" y="21" width="32" height="53" rx="4" fill="#E0F2FE" />
            <rect x="44" y="16" width="12" height="2.5" rx="1.2" fill="#64748B" />
            {/* App icons inside screen */}
            <rect x="38" y="27" width="10" height="10" rx="2.5" fill="#38BDF8" />
            <rect x="52" y="27" width="10" height="10" rx="2.5" fill="#22C55E" />
            <rect x="38" y="41" width="10" height="10" rx="2.5" fill="#FACC15" />
            <rect x="52" y="41" width="10" height="10" rx="2.5" fill="#F472B6" />
            <rect x="38" y="57" width="24" height="11" rx="4" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1" />
            <circle cx="50" cy="78" r="2.5" fill="#94A3B8" />
          </g>
        </g>
      );

    case 'lamp':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <ellipse cx="50" cy="84" rx="20" ry="4.5" fill="#78350F" opacity="0.15" />
          {/* Warm light glow cone */}
          <polygon points="31,49 69,49 82,81 18,81" fill="#FEF08A" opacity="0.55" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Lamp stand & base */}
            <rect x="46.5" y="49" width="7" height="27" fill="#B45309" stroke="#78350F" strokeWidth="2" />
            <ellipse cx="50" cy="78" rx="17" ry="5" fill="#D97706" stroke="#78350F" strokeWidth="2" />
            {/* Warm yellow pleated shade */}
            <polygon points="36,19 64,19 74,49 26,49" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M43 19 L39 49 M50 19 V49 M57 19 L61 49" stroke="#EAB308" strokeWidth="1.5" />
            {/* Pull cord */}
            <path d="M58 49 V60" stroke="#78350F" strokeWidth="2" />
            <circle cx="58" cy="61" r="2.5" fill="#EF4444" />
          </g>
        </g>
      );

    default:
      return null;
  }
}
