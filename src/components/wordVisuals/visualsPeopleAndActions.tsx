import type { ReactNode } from 'react';

interface MiniPersonSpec {
  uid: string;
  cx?: number;
  cy?: number;
  scale?: number;
  shirt: string;
  hair: string;
  hairStyle: 'wavy' | 'short' | 'pigtails' | 'bun' | 'baby' | 'baldTop';
  glasses?: boolean;
  mustache?: boolean;
  bowColor?: string;
}

function MiniPerson({
  uid,
  cx = 50,
  cy = 48,
  scale = 1,
  shirt,
  hair,
  hairStyle,
  glasses = false,
  mustache = false,
  bowColor,
}: MiniPersonSpec) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Back hair for wavy / pigtails / bun */}
      {hairStyle === 'wavy' && (
        <path d="M-21 -12 Q-25 14 -16 18 H16 Q25 14 21 -12 Z" fill={hair} />
      )}
      {hairStyle === 'bun' && (
        <circle cx="0" cy="-31" r="9" fill={hair} />
      )}
      {hairStyle === 'pigtails' && (
        <>
          <circle cx="-23" cy="-8" r="8" fill={hair} />
          <circle cx="23" cy="-8" r="8" fill={hair} />
          {bowColor && (
            <>
              <circle cx="-18" cy="-14" r="3" fill={bowColor} />
              <circle cx="18" cy="-14" r="3" fill={bowColor} />
            </>
          )}
        </>
      )}
      {/* Torso */}
      <path d="M-24 36 Q-24 10 0 10 Q24 10 24 36 Z" fill={shirt} stroke="#0D2B6B" strokeWidth="1.8" />
      {/* Head */}
      <circle cx="0" cy="-10" r="18" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
      {/* Front hair */}
      {hairStyle === 'baby' ? (
        <path d="M-3 -27 Q2 -34 6 -26" fill="none" stroke={hair} strokeWidth="3.5" strokeLinecap="round" />
      ) : hairStyle === 'baldTop' ? (
        <>
          <path d="M-18 -13 Q-19 -22 -12 -23" fill="none" stroke={hair} strokeWidth="5" strokeLinecap="round" />
          <path d="M18 -13 Q19 -22 12 -23" fill="none" stroke={hair} strokeWidth="5" strokeLinecap="round" />
        </>
      ) : (
        <path d="M-18 -13 Q-14 -30 0 -29 Q14 -30 18 -13 Q7 -21 0 -17 Q-7 -21 -18 -13 Z" fill={hair} />
      )}
      {/* Eyes + rosy cheeks + smile */}
      <circle cx="-6.5" cy="-10" r="2.3" fill="#1E293B" />
      <circle cx="6.5" cy="-10" r="2.3" fill="#1E293B" />
      <circle cx="-11" cy="-5" r="2.8" fill="#FB7185" opacity="0.4" />
      <circle cx="11" cy="-5" r="2.8" fill="#FB7185" opacity="0.4" />
      {glasses && (
        <>
          <circle cx="-6.5" cy="-10" r="5.5" fill="none" stroke="#334155" strokeWidth="1.8" />
          <circle cx="6.5" cy="-10" r="5.5" fill="none" stroke="#334155" strokeWidth="1.8" />
          <path d="M-1 -10 H1" stroke="#334155" strokeWidth="1.8" />
        </>
      )}
      {mustache && (
        <path d="M-7 -3 Q0 -6 7 -3" fill="none" stroke={hair} strokeWidth="3.5" strokeLinecap="round" />
      )}
      <path d="M-5.5 -2 Q0 3 5.5 -2" fill="none" stroke="#9F1239" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

export function renderPeopleAndActionsVisual(word: string, uid: string): ReactNode | null {
  switch (word) {
    // ── FAMILY & PEOPLE ───────────────────────────────────────────────────────
    case 'mother':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF1F2" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} shirt="#F43F5E" hair="#7C2D12" hairStyle="wavy" />
          </g>
        </g>
      );
    case 'father':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} shirt="#2563EB" hair="#451A03" hairStyle="short" mustache />
          </g>
        </g>
      );
    case 'sister':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FDF2F8" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} cy={52} scale={0.94} shirt="#EC4899" hair="#92400E" hairStyle="pigtails" bowColor="#FACC15" />
          </g>
        </g>
      );
    case 'brother':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFDF5" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} cy={52} scale={0.94} shirt="#10B981" hair="#78350F" hairStyle="short" />
          </g>
        </g>
      );
    case 'baby':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} cy={54} scale={0.86} shirt="#38BDF8" hair="#B45309" hairStyle="baby" />
            <circle cx="50" cy="54" r="4" fill="#F472B6" stroke="#BE185D" strokeWidth="1.5" />
          </g>
        </g>
      );
    case 'grandma':
    case 'grandmother':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#F5F3FF" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} cy={52} shirt="#8B5CF6" hair="#CBD5E1" hairStyle="bun" glasses />
          </g>
        </g>
      );
    case 'grandpa':
    case 'grandfather':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEF3C7" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} cy={50} shirt="#D97706" hair="#E2E8F0" hairStyle="baldTop" glasses mustache />
          </g>
        </g>
      );
    case 'friend':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFDF5" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} cx={33} cy={54} scale={0.68} shirt="#3B82F6" hair="#78350F" hairStyle="short" />
            <MiniPerson uid={uid} cx={67} cy={54} scale={0.68} shirt="#EC4899" hair="#92400E" hairStyle="pigtails" bowColor="#38BDF8" />
            {/* Heart above friends */}
            <path d="M50 28 C47 24 41 20 42 15 C43 11 48 11 50 15 C52 11 57 11 58 15 C59 20 53 24 50 28 Z" fill="#EF4444" />
          </g>
        </g>
      );
    case 'family':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} cx={32} cy={46} scale={0.68} shirt="#2563EB" hair="#451A03" hairStyle="short" />
            <MiniPerson uid={uid} cx={68} cy={46} scale={0.68} shirt="#F43F5E" hair="#7C2D12" hairStyle="wavy" />
            <MiniPerson uid={uid} cx={50} cy={67} scale={0.56} shirt="#22C55E" hair="#92400E" hairStyle="short" />
          </g>
        </g>
      );
    case 'teacher':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFDF5" />
          {/* Green chalkboard behind */}
          <rect x="13" y="14" width="74" height="44" rx="5" fill="#15803D" stroke="#92400E" strokeWidth="3.5" />
          <text x="69" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FEF9C3">ABC</text>
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} cx={38} cy={60} scale={0.78} shirt="#287CF5" hair="#7C2D12" hairStyle="wavy" glasses />
          </g>
        </g>
      );

    // ── BODY PARTS ────────────────────────────────────────────────────────────
    case 'head':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Ears + neck + full friendly head */}
            <rect x="42" y="72" width="16" height="14" rx="4" fill={`url(#${uid}-skin)`} />
            <circle cx="22" cy="50" r="7.5" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
            <circle cx="78" cy="50" r="7.5" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
            <circle cx="50" cy="49" r="28" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="2.2" />
            <path d="M22 44 Q25 18 50 18 Q75 18 78 44 Q64 31 50 36 Q36 31 22 44 Z" fill="#78350F" />
            <circle cx="40" cy="49" r="3.2" fill="#1E293B" />
            <circle cx="60" cy="49" r="3.2" fill="#1E293B" />
            <path d="M42 62 Q50 69 58 62" fill="none" stroke="#9F1239" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'eyes':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Eyebrows */}
            <path d="M18 33 Q31 27 42 33 M58 33 Q69 27 82 33" fill="none" stroke="#451A03" strokeWidth="3.5" strokeLinecap="round" />
            {/* Realistic pair of sparkling eyes */}
            {[30, 70].map((cx, i) => (
              <g key={i}>
                <path d={`M${cx - 14} 52 Q${cx} 36 ${cx + 14} 52 Q${cx} 68 ${cx - 14} 52 Z`} fill="#FFFFFF" stroke="#334155" strokeWidth="2.2" />
                <circle cx={cx} cy="52" r="7.5" fill="#2563EB" />
                <circle cx={cx} cy="52" r="3.8" fill="#0F172A" />
                <circle cx={cx - 2.5} cy="49" r="2" fill="#FFFFFF" />
              </g>
            ))}
          </g>
        </g>
      );

    case 'ears':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF7ED" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Clear anatomical pair of left & right ears */}
            <path d="M36 27 C20 27 17 47 22 61 C25 71 33 74 37 67 C40 61 36 53 33 49 C31 45 33 38 38 36 C41 34 40 27 36 27 Z" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="2.5" />
            <path d="M31 37 Q24 46 30 57" fill="none" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
            <path d="M64 27 C80 27 83 47 78 61 C75 71 67 74 63 67 C60 61 64 53 67 49 C69 45 67 38 62 36 C59 34 60 27 64 27 Z" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="2.5" />
            <path d="M69 37 Q76 46 70 57" fill="none" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'nose':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF7ED" />
          {/* Soft faded face context so nose is clearly on a face, never a random triangle */}
          <circle cx="50" cy="50" r="34" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="2" opacity="0.45" />
          <circle cx="37" cy="40" r="3" fill="#475569" opacity="0.45" />
          <circle cx="63" cy="40" r="3" fill="#475569" opacity="0.45" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Highlighted realistic nose */}
            <path d="M50 31 V53 Q39 60 44 65 Q50 67 56 65 Q61 60 52 53" fill="#F4A27E" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="46" cy="61" r="1.8" fill="#7C2D12" />
            <circle cx="54" cy="61" r="1.8" fill="#7C2D12" />
          </g>
        </g>
      );

    case 'mouth':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF1F2" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Warm smiling lips, bright teeth & tongue */}
            <path d="M20 46 Q38 35 50 42 Q62 35 80 46 Q50 51 20 46 Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="2" />
            <path d="M22 47 Q50 79 78 47 Q50 52 22 47 Z" fill="#9F1239" stroke="#881337" strokeWidth="2" />
            <path d="M28 48 Q50 52 72 48 L68 55 Q50 57 32 55 Z" fill="#FFFFFF" />
            <ellipse cx="50" cy="64" rx="11" ry="5" fill="#FB7185" />
          </g>
        </g>
      );

    case 'hands':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Two articulated open hands */}
            <path
              d="M20 79 L18 52 Q18 47 22 47 Q25 47 25 52 L25 32 Q25 27 29 27 Q32 27 32 32 L33 27 Q33 22 37 22 Q40 22 40 27 L41 34 Q41 29 45 29 Q48 29 48 34 V56 Q52 49 55 52 Q57 55 52 63 L46 79 Z"
              fill={`url(#${uid}-skin)`}
              stroke="#B45309"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M80 79 L82 52 Q82 47 78 47 Q75 47 75 52 L75 32 Q75 27 71 27 Q68 27 68 32 L67 27 Q67 22 63 22 Q60 22 60 27 L59 34 Q59 29 55 29 Q52 29 52 34 V56 Q48 49 45 52 Q43 55 48 63 L54 79 Z"
              fill={`url(#${uid}-skin)`}
              stroke="#B45309"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
        </g>
      );

    case 'arms':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Torso context + highlighted raised arms */}
            <rect x="37" y="37" width="26" height="44" rx="6" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" />
            <circle cx="50" cy="24" r="11" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.5" opacity="0.7" />
            <path d="M37 42 L18 52 L16 32" fill="none" stroke={`url(#${uid}-skin)`} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M63 42 L82 52 L84 32" fill="none" stroke={`url(#${uid}-skin)`} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="16" cy="29" r="5.5" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.5" />
            <circle cx="84" cy="29" r="5.5" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'legs':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFDF5" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Shorts + pair of legs with knees & sneakers */}
            <rect x="31" y="18" width="38" height="20" rx="4" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
            <rect x="34" y="38" width="12" height="39" rx="5" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
            <rect x="54" y="38" width="12" height="39" rx="5" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
            <path d="M37 56 H43 M57 56 H63" stroke="#B45309" strokeWidth="1.5" strokeLinecap="round" />
            <ellipse cx="38" cy="80" rx="9" ry="5" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
            <ellipse cx="62" cy="80" rx="9" ry="5" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'feet':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Pair of cute illustrated bare feet with neat toes */}
            <path d="M22 36 C22 28 42 28 42 40 L40 72 C40 79 25 79 25 71 Z" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="2" />
            <path d="M58 40 C58 28 78 28 78 36 L75 71 C75 79 60 79 60 72 Z" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="2" />
            {/* Toes */}
            {[25, 29.5, 34, 38.5].map((x, idx) => (
              <circle key={idx} cx={x} cy={27 + idx * 0.8} r={3 - idx * 0.3} fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.3" />
            ))}
            {[75, 70.5, 66, 61.5].map((x, idx) => (
              <circle key={idx} cx={x} cy={27 + idx * 0.8} r={3 - idx * 0.3} fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.3" />
            ))}
          </g>
        </g>
      );

    // ── EMOTIONS ──────────────────────────────────────────────────────────────
    case 'happy':
    case 'sad':
    case 'angry':
    case 'scared':
    case 'sleepy':
    case 'surprised':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill={word === 'angry' ? '#FEE2E2' : word === 'sad' ? '#EFF6FF' : word === 'sleepy' ? '#EEF2FF' : '#FEFCE8'} />
          <g filter={`url(#${uid}-shadow)`}>
            <circle cx="50" cy="52" r="31" fill={word === 'angry' ? '#FCA5A5' : '#FACC15'} stroke={word === 'angry' ? '#B91C1C' : '#CA8A04'} strokeWidth="2.5" />
            {word === 'happy' && (
              <>
                <path d="M34 45 Q39 38 44 45 M56 45 Q61 38 66 45" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="32" cy="55" r="4" fill="#FB7185" opacity="0.55" />
                <circle cx="68" cy="55" r="4" fill="#FB7185" opacity="0.55" />
                <path d="M35 58 Q50 75 65 58 Z" fill="#9F1239" stroke="#1E293B" strokeWidth="2" />
              </>
            )}
            {word === 'sad' && (
              <>
                <path d="M32 40 L43 36 M68 40 L57 36" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
                <circle cx="39" cy="47" r="3.5" fill="#1E293B" />
                <circle cx="61" cy="47" r="3.5" fill="#1E293B" />
                <path d="M64 53 C61 58 59 61 59 64 A5 5 0 0 0 69 64 C69 61 67 58 64 53 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.5" />
                <path d="M37 68 Q50 58 63 68" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
              </>
            )}
            {word === 'angry' && (
              <>
                <path d="M30 37 L44 44 M70 37 L56 44" stroke="#7F1D1D" strokeWidth="4" strokeLinecap="round" />
                <circle cx="39" cy="48" r="3.5" fill="#1E293B" />
                <circle cx="61" cy="48" r="3.5" fill="#1E293B" />
                <path d="M36 67 Q50 58 64 67" fill="none" stroke="#7F1D1D" strokeWidth="3.5" strokeLinecap="round" />
              </>
            )}
            {word === 'scared' && (
              <>
                <path d="M32 37 Q39 32 45 37 M55 37 Q61 32 68 37" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
                <circle cx="39" cy="48" r="5.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                <circle cx="61" cy="48" r="5.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                <circle cx="39" cy="48" r="2.2" fill="#1E293B" />
                <circle cx="61" cy="48" r="2.2" fill="#1E293B" />
                <path d="M38 66 Q44 61 50 66 Q56 71 62 66" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
              </>
            )}
            {word === 'sleepy' && (
              <>
                <path d="M33 48 Q39 54 45 48 M55 48 Q61 54 67 48" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
                <ellipse cx="50" cy="64" rx="5" ry="6" fill="#9F1239" />
                <text x="72" y="25" fontSize="14" fontWeight="800" fill="#4F46E5">Z</text>
                <text x="82" y="17" fontSize="10" fontWeight="800" fill="#6366F1">z</text>
              </>
            )}
            {word === 'surprised' && (
              <>
                <path d="M32 35 Q39 29 45 35 M55 35 Q61 29 68 35" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
                <circle cx="39" cy="46" r="5.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                <circle cx="61" cy="46" r="5.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
                <circle cx="39" cy="46" r="2.5" fill="#1E293B" />
                <circle cx="61" cy="46" r="2.5" fill="#1E293B" />
                <ellipse cx="50" cy="66" rx="7" ry="9" fill="#9F1239" stroke="#1E293B" strokeWidth="2" />
              </>
            )}
          </g>
        </g>
      );

    // ── ACTIONS & VERBS (9 distinct illustrated full-color kid scenes!) ───────
    case 'run':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF7ED" />
          {/* Speed lines */}
          <path d="M12 42 H28 M9 52 H23" stroke="#FB923C" strokeWidth="3" strokeLinecap="round" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Sprinting kid */}
            <circle cx="56" cy="24" r="10" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
            <path d="M47 21 Q53 12 65 19" fill="#78350F" />
            <path d="M51 35 L43 56" stroke="#EF4444" strokeWidth="13" strokeLinecap="round" />
            <path d="M50 40 L67 45 L75 35 M48 41 L32 48 L36 58" fill="none" stroke={`url(#${uid}-skin)`} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M43 56 L62 63 L65 81 M43 56 L26 69 L18 65" fill="none" stroke="#2563EB" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'walk':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFDF5" />
          <path d="M12 83 H88" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" />
          <g filter={`url(#${uid}-shadow)`}>
            <circle cx="50" cy="23" r="10" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
            <path d="M41 21 Q48 11 59 19" fill="#78350F" />
            <rect x="43" y="34" width="14" height="24" rx="6" fill="#22C55E" stroke="#15803D" strokeWidth="1.8" />
            <path d="M44 40 L33 54 M56 40 L68 51" fill="none" stroke={`url(#${uid}-skin)`} strokeWidth="6" strokeLinecap="round" />
            <path d="M46 58 L35 80 M54 58 L65 80" fill="none" stroke="#1E3A8A" strokeWidth="7" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'jump':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <ellipse cx="50" cy="86" rx="16" ry="4" fill="#0D2B6B" opacity="0.18" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Joyful kid mid-air with arms up & upward bounce arcs */}
            <circle cx="50" cy="22" r="10" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
            <path d="M41 19 Q50 10 59 19" fill="#78350F" />
            <path d="M43 37 L29 21 M57 37 L71 21" fill="none" stroke={`url(#${uid}-skin)`} strokeWidth="6" strokeLinecap="round" />
            <rect x="43" y="33" width="14" height="22" rx="6" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.8" />
            <path d="M46 55 L34 69 L39 76 M54 55 L66 69 L61 76" fill="none" stroke="#2563EB" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M22 72 Q22 62 28 58 M78 72 Q78 62 72 58" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'sleep':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#1E1B4B" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Cozy bed, pillow, sleeping child & Zzz */}
            <rect x="14" y="57" width="72" height="21" rx="6" fill="#6366F1" stroke="#4338CA" strokeWidth="2" />
            <rect x="16" y="45" width="21" height="14" rx="5" fill="#FFFFFF" />
            <circle cx="29" cy="44" r="11" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.5" />
            <path d="M24 44 Q28 47 32 44" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
            <path d="M36 49 H82 V74 H36 Z" fill="#818CF8" stroke="#4338CA" strokeWidth="2" />
            <text x="58" y="34" fontSize="14" fontWeight="800" fill="#FDE047">Z</text>
            <text x="70" y="25" fontSize="11" fontWeight="800" fill="#FEF08A">z</text>
          </g>
        </g>
      );

    case 'eat':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF7ED" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Happy kid sitting behind a plate with fork & spoon */}
            <circle cx="50" cy="27" r="13" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
            <path d="M38 24 Q49 12 62 24" fill="#78350F" />
            <circle cx="45" cy="27" r="2" fill="#1E293B" />
            <circle cx="55" cy="27" r="2" fill="#1E293B" />
            <path d="M45 33 Q50 38 55 33" fill="none" stroke="#9F1239" strokeWidth="2" strokeLinecap="round" />
            <path d="M31 58 Q33 41 50 41 Q67 41 69 58 Z" fill="#F97316" stroke="#C2410C" strokeWidth="2" />
            {/* Table + plate with yummy meal */}
            <rect x="14" y="57" width="72" height="27" rx="5" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
            <ellipse cx="50" cy="69" rx="18" ry="9" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
            <circle cx="47" cy="68" r="4" fill="#EF4444" />
            <circle cx="54" cy="70" r="3.5" fill="#22C55E" />
            <path d="M25 60 V77 M75 60 V77" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'read':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Kid looking happily into an open storybook */}
            <circle cx="50" cy="26" r="13" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
            <path d="M37 24 Q50 11 63 24" fill="#78350F" />
            <circle cx="45" cy="28" r="2" fill="#1E293B" />
            <circle cx="55" cy="28" r="2" fill="#1E293B" />
            <path d="M46 34 Q50 37 54 34" fill="none" stroke="#9F1239" strokeWidth="2" strokeLinecap="round" />
            <path d="M31 58 Q33 41 50 41 Q67 41 69 58 Z" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" />
            {/* Open colorful book held in front */}
            <polygon points="22,52 50,58 50,82 22,76" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="78,52 50,58 50,82 78,76" fill="#F8FAFC" stroke="#2563EB" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M28 60 L44 63 M28 67 L44 70 M56 63 L72 60 M56 70 L72 67" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'sit':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#F5F3FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Wooden chair */}
            <path d="M30 33 V62 H59 V84 M33 62 V84" fill="none" stroke="#92400E" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* Child seated neatly on chair */}
            <circle cx="43" cy="23" r="10" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
            <path d="M34 20 Q43 11 52 20" fill="#78350F" />
            <rect x="36" y="34" width="14" height="24" rx="5" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="1.8" />
            <path d="M44 55 H64 L67 80" fill="none" stroke="#1E3A8A" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M44 41 L57 48" fill="none" stroke={`url(#${uid}-skin)`} strokeWidth="5.5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'stand':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFEFF" />
          <path d="M16 84 H84" stroke="#14B8A6" strokeWidth="4" strokeLinecap="round" />
          <g filter={`url(#${uid}-shadow)`}>
            <circle cx="50" cy="22" r="10" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
            <path d="M41 20 Q50 10 59 20" fill="#78350F" />
            <rect x="41" y="33" width="18" height="25" rx="6" fill="#14B8A6" stroke="#0F766E" strokeWidth="1.8" />
            <path d="M41 38 L34 55 M59 38 L66 55" fill="none" stroke={`url(#${uid}-skin)`} strokeWidth="5.5" strokeLinecap="round" />
            <rect x="42" y="58" width="6.5" height="23" rx="3" fill="#1E3A8A" />
            <rect x="51.5" y="58" width="6.5" height="23" rx="3" fill="#1E3A8A" />
          </g>
        </g>
      );

    case 'clap':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          {/* Clap rays */}
          <path d="M50 15 V24 M30 22 L37 29 M70 22 L63 29" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Clapping hands coming together in foreground */}
            <path d="M23 76 L26 49 L38 35 Q43 32 45 38 L47 64 L35 80 Z" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M77 76 L74 49 L62 35 Q57 32 55 38 L53 64 L65 80 Z" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="50" cy="46" r="5" fill="#FACC15" opacity="0.8" />
          </g>
        </g>
      );

    // ── GREETINGS ─────────────────────────────────────────────────────────────
    case 'hello':
    case 'hi':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} cx={44} cy={56} scale={0.92} shirt="#287CF5" hair="#78350F" hairStyle="short" />
            {/* Friendly raised waving hand + wave arcs */}
            <path d="M62 56 L74 36" stroke="#287CF5" strokeWidth="7" strokeLinecap="round" />
            <circle cx="76" cy="31" r="6.5" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
            <path d="M67 22 Q72 17 78 20 M84 27 Q88 32 85 38" fill="none" stroke="#FFAB45" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'goodbye':
    case 'bye':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFEFF" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} cx={44} cy={56} scale={0.92} shirt="#14B8A6" hair="#92400E" hairStyle="pigtails" bowColor="#F472B6" />
            <path d="M63 54 L76 34" stroke="#14B8A6" strokeWidth="7" strokeLinecap="round" />
            <circle cx="77" cy="29" r="6" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="1.8" />
            <path d="M69 20 Q76 16 83 22 M70 15 Q78 10 86 17" fill="none" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'please':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FDF2F8" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} cx={50} cy={50} scale={0.92} shirt="#EC4899" hair="#7C2D12" hairStyle="wavy" />
            {/* Polite pressed hands together */}
            <path d="M44 69 L50 54 L56 69 Z" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="2" />
            <path d="M50 55 V68" stroke="#B45309" strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'thank you':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF1F2" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} cx={47} cy={54} scale={0.92} shirt="#F43F5E" hair="#451A03" hairStyle="short" />
            {/* Little thank-you gift / flower + glowing heart */}
            <path d="M72 34 C68 29 61 25 62 19 C63 14 70 14 72 19 C74 14 81 14 82 19 C83 25 76 29 72 34 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
            <rect x="61" y="54" width="20" height="17" rx="3" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
            <path d="M71 54 V71 M61 62 H81" stroke="#EF4444" strokeWidth="3" />
          </g>
        </g>
      );

    // ── BASIC INSTRUCTIONS ────────────────────────────────────────────────────
    case 'look':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Magnifying glass focusing cleanly on a cute star/leaf */}
            <circle cx="43" cy="43" r="24" fill="#E0F2FE" stroke="#2563EB" strokeWidth="5" />
            <path d="M60 60 L80 80" stroke="#92400E" strokeWidth="8" strokeLinecap="round" />
            <polygon points="43,27 47,37 58,38 50,45 52,56 43,50 34,56 36,45 28,38 39,37" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.8" />
          </g>
        </g>
      );

    case 'listen':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFEFF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Detailed ear receiving musical sound waves */}
            <path d="M48 22 C28 22 25 46 31 64 C35 76 44 80 49 71 C53 63 48 53 45 48 C42 43 45 35 51 33 C55 30 53 22 48 22 Z" fill={`url(#${uid}-skin)`} stroke="#B45309" strokeWidth="2.5" />
            <path d="M42 35 Q33 46 41 59" fill="none" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
            {/* Sound waves + music note */}
            <path d="M60 39 Q67 48 60 57 M69 32 Q79 48 69 64" fill="none" stroke="#0EA5E9" strokeWidth="3.8" strokeLinecap="round" />
            <circle cx="77" cy="24" r="3.5" fill="#2563EB" />
            <path d="M80 24 V13 L87 16" fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'point':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Clear pointing hand aimed at a bright star */}
            <path
              d="M17 50 H52 Q58 50 58 55 Q58 60 52 60 H42 V65 Q48 65 48 70 Q48 74 42 74 H25 Q17 74 17 65 Z"
              fill={`url(#${uid}-skin)`}
              stroke="#B45309"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon points="75,34 78,43 87,44 80,50 82,59 75,54 68,59 70,50 63,44 72,43" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.8" />
          </g>
        </g>
      );

    case 'open':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFDF5" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Open wooden door letting warm sunshine inside */}
            <rect x="28" y="18" width="44" height="64" fill="#FEF08A" stroke="#78350F" strokeWidth="3" />
            <polygon points="28,18 52,25 52,75 28,82" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
            <circle cx="46" cy="50" r="2.5" fill="#FACC15" />
            <path d="M58 50 H78 M72 44 L78 50 L72 56" fill="none" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'close':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEF2F2" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Closed wooden door with inward closing arrow */}
            <rect x="30" y="18" width="40" height="64" rx="2" fill="#B45309" stroke="#78350F" strokeWidth="2.8" />
            <rect x="36" y="25" width="28" height="20" rx="2" fill="#92400E" />
            <rect x="36" y="51" width="28" height="24" rx="2" fill="#92400E" />
            <circle cx="62" cy="50" r="3" fill="#FACC15" />
            <path d="M12 50 H28 M22 44 L28 50 L22 56" fill="none" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'stop':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEF2F2" />
          <g filter={`url(#${uid}-shadow)`}>
            <polygon points="34,14 66,14 86,34 86,66 66,86 34,86 14,66 14,34" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
            {/* White open STOP palm silhouette inside octagon */}
            <path
              d="M36 69 L35 45 Q35 42 38 42 Q40 42 40 45 V33 Q40 30 43 30 Q46 30 46 33 V29 Q46 26 49 26 Q52 26 52 29 V33 Q52 30 55 30 Q58 30 58 33 V52 L63 47 Q66 45 68 48 Q70 51 64 59 L58 69 Z"
              fill="#FFFFFF"
            />
          </g>
        </g>
      );

    // ── BASIC OPPOSITES ───────────────────────────────────────────────────────
    case 'big':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Huge beach ball contrasted with a tiny grey dot on bottom right */}
            <circle cx="43" cy="48" r="30" fill="#287CF5" stroke="#1E3A8A" strokeWidth="2.5" />
            <circle cx="33" cy="37" r="9" fill="#93C5FD" opacity="0.6" />
            <circle cx="81" cy="72" r="7" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'small':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF7ED" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Faded big outline contrast + tiny cute ladybug highlighted */}
            <circle cx="34" cy="45" r="24" fill="none" stroke="#CBD5E1" strokeWidth="2.5" strokeDasharray="4 4" />
            <circle cx="71" cy="65" r="10" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
            <path d="M64 60 Q71 54 78 60" fill="#1E293B" />
            <circle cx="68" cy="66" r="1.5" fill="#1E293B" />
            <circle cx="74" cy="66" r="1.5" fill="#1E293B" />
          </g>
        </g>
      );

    case 'fast':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <path d="M12 40 H29 M8 52 H24 M14 64 H31" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Fast speeding red rocket */}
            <polygon points="34,47 22,52 34,57" fill="#FACC15" />
            <path d="M35 43 Q60 36 86 50 Q60 64 35 57 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
            <circle cx="58" cy="50" r="6" fill="#BAE6FD" stroke="#1E3A8A" strokeWidth="2" />
          </g>
        </g>
      );

    case 'slow':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFDF5" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Cute storybook snail with spiral shell & antennae */}
            <path d="M16 74 H74 Q82 74 82 65 Q82 57 75 56 Q69 55 68 65 H24 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2.2" />
            <path d="M74 56 L70 43 M79 57 L83 45" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="70" cy="42" r="2.8" fill="#1E293B" />
            <circle cx="83" cy="44" r="2.8" fill="#1E293B" />
            <circle cx="44" cy="54" r="18" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" />
            <path d="M44 54 m-2 0 a 2 2 0 1 0 4 0 a 5 5 0 1 0 -10 0 a 9 9 0 1 0 18 0" fill="none" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'up':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill={`url(#${uid}-sky)`} />
          <g filter={`url(#${uid}-shadow)`}>
            <polygon points="50,15 74,43 60,43 60,82 40,82 40,43 26,43" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        </g>
      );

    case 'down':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFEFF" />
          <g filter={`url(#${uid}-shadow)`}>
            <polygon points="50,85 74,57 60,57 60,18 40,18 40,57 26,57" fill="#14B8A6" stroke="#0F766E" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        </g>
      );

    // ── ABOUT ME / SELF-INTRODUCTION ──────────────────────────────────────────
    case 'i am':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <g filter={`url(#${uid}-shadow)`}>
            <MiniPerson uid={uid} cx={50} cy={58} scale={0.92} shirt="#2563EB" hair="#78350F" hairStyle="short" />
          </g>
          <circle cx="76" cy="24" r="10" fill="#FACC15" />
          <text x="76" y="28" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0D2B6B">I</text>
        </g>
      );

    case 'my name is':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF7ED" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Friendly kid name badge card */}
            <rect x="13" y="25" width="74" height="50" rx="10" fill="#FFFFFF" stroke="#287CF5" strokeWidth="3" />
            <rect x="13" y="25" width="74" height="17" rx="8" fill="#287CF5" />
            <text x="50" y="37" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#FFFFFF">HELLO!</text>
            <text x="50" y="61" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0D2B6B">NAME</text>
          </g>
        </g>
      );

    case 'i like':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FFF1F2" />
          <g filter={`url(#${uid}-shadow)`}>
            <path d="M50 78 C20 58 18 32 34 26 C42 23 48 29 50 35 C52 29 58 23 66 26 C82 32 80 58 50 78 Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="2.5" />
            <circle cx="38" cy="39" r="4" fill="#FECDD3" opacity="0.8" />
          </g>
        </g>
      );

    case 'i have':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#ECFDF5" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Happy gift box held with ribbon */}
            <rect x="22" y="42" width="56" height="40" rx="6" fill="#34D399" stroke="#047857" strokeWidth="2.2" />
            <rect x="18" y="32" width="64" height="13" rx="4" fill="#10B981" stroke="#047857" strokeWidth="2.2" />
            <rect x="45" y="32" width="10" height="50" fill="#FACC15" />
            <path d="M50 32 C38 18 28 24 38 32 M50 32 C62 18 72 24 62 32" fill="#FACC15" stroke="#B45309" strokeWidth="1.8" />
          </g>
        </g>
      );

    case 'i can':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#FEFCE8" />
          <g filter={`url(#${uid}-shadow)`}>
            <polygon points="50,14 60,36 84,39 66,55 71,79 50,67 29,79 34,55 16,39 40,36" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="43" cy="48" r="2.6" fill="#78350F" />
            <circle cx="57" cy="48" r="2.6" fill="#78350F" />
            <path d="M43 56 Q50 62 57 56" fill="none" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'how old are you':
      return (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#F5F3FF" />
          <g filter={`url(#${uid}-shadow)`}>
            {/* Cheerful birthday cake with 6 lit candles */}
            <rect x="19" y="54" width="62" height="28" rx="6" fill="#F472B6" stroke="#BE185D" strokeWidth="2.2" />
            <path d="M19 60 Q28 69 37 60 Q46 69 55 60 Q64 69 73 60 Q79 65 81 60 V54 H19 Z" fill="#FFFFFF" />
            {[29, 39, 50, 61, 71].map((x) => (
              <g key={x}>
                <rect x={x - 2.5} y="34" width="5" height="20" rx="2" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.2" />
                <ellipse cx={x} cy="29" rx="3" ry="5" fill="#FACC15" />
              </g>
            ))}
          </g>
        </g>
      );

    default:
      return null;
  }
}
