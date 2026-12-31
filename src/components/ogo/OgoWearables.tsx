import type { OgoOutfitType } from '../../types';

/**
 * Behind-body layer for costumes/accessories that sit behind Ogo (capes & fairy wings).
 */
export function OgoBackLayer({
  variant,
  accessory,
}: {
  variant: OgoOutfitType;
  accessory: string;
}) {
  return (
    <>
      {variant === 'superhero' && (
        <svg
          viewBox="0 0 120 110"
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[112%] -z-10 accessory-float"
        >
          <path
            d="M32 18 Q60 12 88 18 L112 96 Q78 82 60 98 Q42 82 8 96 Z"
            fill="#EF4444"
            stroke="#991B1B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M38 22 L20 88 M82 22 L100 88"
            stroke="#F87171"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.6"
          />
        </svg>
      )}
      {variant === 'wizard' && (
        <svg
          viewBox="0 0 120 100"
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[108%] -z-10"
        >
          <path
            d="M30 22 Q60 16 90 22 L108 92 Q60 76 12 92 Z"
            fill="#4338CA"
            stroke="#1E1B4B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="36" cy="54" r="3" fill="#FACC15" />
          <circle cx="84" cy="58" r="2.5" fill="#FACC15" />
          <circle cx="60" cy="72" r="2.5" fill="#FDE047" />
        </svg>
      )}
      {accessory === 'wings' && (
        <svg
          viewBox="0 0 140 90"
          aria-hidden="true"
          className="pointer-events-none absolute top-[22%] left-1/2 -translate-x-1/2 w-[138%] -z-10 accessory-float"
        >
          <path
            d="M66 44 C46 8, 8 6, 8 34 C8 54, 34 56, 62 48 Z"
            fill="#A5F3FC"
            fillOpacity="0.82"
            stroke="#06B6D4"
            strokeWidth="2.5"
          />
          <path
            d="M62 48 C38 56, 16 70, 26 82 C36 90, 56 72, 66 54 Z"
            fill="#DDD6FE"
            fillOpacity="0.82"
            stroke="#8B5CF6"
            strokeWidth="2.5"
          />
          <path
            d="M74 44 C94 8, 132 6, 132 34 C132 54, 106 56, 78 48 Z"
            fill="#A5F3FC"
            fillOpacity="0.82"
            stroke="#06B6D4"
            strokeWidth="2.5"
          />
          <path
            d="M78 48 C102 56, 124 70, 114 82 C104 90, 84 72, 74 54 Z"
            fill="#DDD6FE"
            fillOpacity="0.82"
            stroke="#8B5CF6"
            strokeWidth="2.5"
          />
        </svg>
      )}
    </>
  );
}

/**
 * Foreground costume layer for the 6 extended themed costumes.
 */
export function OgoCostumeLayer({ variant }: { variant: OgoOutfitType }) {
  switch (variant) {
    case 'astronaut':
      return (
        <>
          {/* Glossy translucent space visor ring */}
          <svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            className="pointer-events-none absolute -top-[10%] left-1/2 -translate-x-1/2 w-[92%]"
          >
            <circle cx="50" cy="48" r="42" fill="#E0F2FE" fillOpacity="0.22" stroke="#CBD5E1" strokeWidth="5" />
            <circle cx="50" cy="48" r="42" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="18 220" strokeLinecap="round" />
            <rect x="20" y="79" width="60" height="12" rx="6" fill="#F97316" stroke="#9A3412" strokeWidth="2.2" />
            <circle cx="38" cy="85" r="3" fill="#FFFFFF" />
            <circle cx="50" cy="85" r="3" fill="#38BDF8" />
            <circle cx="62" cy="85" r="3" fill="#FACC15" />
          </svg>
        </>
      );
    case 'chef':
      return (
        <>
          {/* Fluffy white chef toque hat */}
          <svg
            viewBox="0 0 90 56"
            aria-hidden="true"
            className="pointer-events-none absolute -top-[28%] left-1/2 -translate-x-1/2 w-[66%] drop-shadow-sm accessory-float"
          >
            <circle cx="28" cy="22" r="15" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
            <circle cx="45" cy="17" r="17" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
            <circle cx="62" cy="22" r="15" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
            <rect x="20" y="30" width="50" height="18" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
            <rect x="20" y="42" width="50" height="5" rx="2" fill="#EF4444" />
          </svg>
          {/* Red chef neckerchief */}
          <svg
            viewBox="0 0 80 30"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[18%] left-1/2 -translate-x-1/2 w-[64%] drop-shadow-sm"
          >
            <path d="M12 8 Q40 20 68 8 L60 22 Q40 28 20 22 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
            <circle cx="40" cy="16" r="4" fill="#FFFFFF" stroke="#991B1B" strokeWidth="1.5" />
          </svg>
        </>
      );
    case 'artist':
      return (
        <>
          {/* Cozy French red beret */}
          <svg
            viewBox="0 0 90 48"
            aria-hidden="true"
            className="pointer-events-none absolute -top-[18%] left-[44%] -translate-x-1/2 w-[68%] -rotate-6 drop-shadow-sm"
          >
            <ellipse cx="45" cy="28" rx="34" ry="15" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
            <rect x="42" y="7" width="6" height="9" rx="3" fill="#7F1D1D" />
            <path d="M22 25 Q40 16 64 23" stroke="#FCA5A5" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.65" />
          </svg>
          {/* Tiny wooden paint palette badge */}
          <svg
            viewBox="0 0 56 42"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[14%] -right-[6%] w-[38%] drop-shadow-sm accessory-float"
          >
            <ellipse cx="28" cy="21" rx="22" ry="16" fill="#FDE68A" stroke="#92400E" strokeWidth="2.2" />
            <circle cx="17" cy="17" r="3.5" fill="#EF4444" />
            <circle cx="28" cy="12" r="3.5" fill="#287CF5" />
            <circle cx="39" cy="17" r="3.5" fill="#22C55E" />
            <circle cx="36" cy="27" r="3.5" fill="#A855F7" />
            <circle cx="18" cy="27" r="4" fill="#FFFFFF" stroke="#92400E" strokeWidth="1.5" />
          </svg>
        </>
      );
    case 'pirate':
      return (
        <>
          {/* Friendly pirate tricorn hat with golden feather */}
          <svg
            viewBox="0 0 100 54"
            aria-hidden="true"
            className="pointer-events-none absolute -top-[22%] left-1/2 -translate-x-1/2 w-[82%] drop-shadow-sm"
          >
            <path d="M8 42 Q50 54 92 42 Q80 12 50 10 Q20 12 8 42 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
            <path d="M10 38 Q50 48 90 38" fill="none" stroke="#FACC15" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="50" cy="28" r="5" fill="#FACC15" stroke="#92400E" strokeWidth="1.5" />
            <path d="M68 18 Q84 4 92 14 Q82 22 72 24 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="1.8" />
          </svg>
          {/* Cheerful red bandana */}
          <svg
            viewBox="0 0 80 24"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[22%] left-1/2 -translate-x-1/2 w-[62%] drop-shadow-sm"
          >
            <path d="M12 6 L68 6 L40 21 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="32" cy="11" r="1.8" fill="#FFFFFF" />
            <circle cx="48" cy="11" r="1.8" fill="#FFFFFF" />
            <circle cx="40" cy="15" r="1.8" fill="#FFFFFF" />
          </svg>
        </>
      );
    case 'wizard':
      return (
        <>
          {/* Starry midnight wizard hat */}
          <svg
            viewBox="0 0 100 66"
            aria-hidden="true"
            className="pointer-events-none absolute -top-[34%] left-1/2 -translate-x-1/2 w-[78%] drop-shadow-sm accessory-float"
          >
            <ellipse cx="50" cy="54" rx="42" ry="9" fill="#312E81" stroke="#1E1B4B" strokeWidth="2.5" />
            <path d="M22 52 L54 6 L78 52 Z" fill="#4338CA" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M28 45 Q50 40 72 45" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" fill="none" />
            <circle cx="48" cy="28" r="3" fill="#FDE047" />
            <polygon points="60,34 62,38 66,38 63,40 64,44 60,42 56,44 57,40 54,38 58,38" fill="#FACC15" />
          </svg>
        </>
      );
    case 'superhero':
      return (
        <>
          {/* Heroic star chest emblem */}
          <svg
            viewBox="0 0 60 54"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[12%] left-1/2 -translate-x-1/2 w-[40%] drop-shadow-sm"
          >
            <polygon points="30,4 54,20 42,50 18,50 6,20" fill="#FACC15" stroke="#B45309" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="30,14 34,24 44,24 36,30 39,40 30,34 21,40 24,30 16,24 26,24" fill="#EF4444" />
          </svg>
        </>
      );
    default:
      return null;
  }
}

/**
 * Foreground accessory layer covering all 13 wearable accessories.
 */
export function OgoAccessoryLayer({ accessory }: { accessory: string }) {
  switch (accessory) {
    case 'crown':
      return (
        <svg viewBox="0 0 64 36" aria-hidden="true" className="pointer-events-none absolute -top-[14%] left-1/2 -translate-x-1/2 w-[52%] drop-shadow-sm accessory-float">
          <path d="M6 30 L12 10 L26 20 L32 6 L38 20 L52 10 L58 30 Z" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="18" r="3" fill="#287CF5" />
        </svg>
      );
    case 'party_hat':
      return (
        <svg viewBox="0 0 64 46" aria-hidden="true" className="pointer-events-none absolute -top-[20%] left-1/2 -translate-x-1/2 w-[48%] drop-shadow-sm accessory-float">
          <polygon points="32,4 14,40 50,40" fill="#287CF5" stroke="#0D2B6B" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="5" r="4" fill="#FFAB45" />
          <path d="M22 28 L42 28" stroke="#FFAB45" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'star_glasses':
      return (
        <svg viewBox="0 0 80 30" aria-hidden="true" className="pointer-events-none absolute top-[28%] left-1/2 -translate-x-1/2 w-[62%] drop-shadow-sm">
          <polygon points="20,4 24,12 33,13 26,19 28,27 20,23 12,27 14,19 7,13 16,12" fill="#FACC15" fillOpacity="0.9" stroke="#0D2B6B" strokeWidth="2" />
          <polygon points="60,4 64,12 73,13 66,19 68,27 60,23 52,27 54,19 47,13 56,12" fill="#FACC15" fillOpacity="0.9" stroke="#0D2B6B" strokeWidth="2" />
          <path d="M32 15 L48 15" stroke="#0D2B6B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'heart_glasses':
      return (
        <svg viewBox="0 0 84 32" aria-hidden="true" className="pointer-events-none absolute top-[29%] left-1/2 -translate-x-1/2 w-[64%] drop-shadow-sm">
          <path d="M22 27 C10 19, 8 9, 16 7 C19 6, 21 8, 22 11 C23 8, 25 6, 28 7 C36 9, 34 19, 22 27 Z" fill="#FB7185" fillOpacity="0.92" stroke="#9F1239" strokeWidth="2" />
          <path d="M62 27 C50 19, 48 9, 56 7 C59 6, 61 8, 62 11 C63 8, 65 6, 68 7 C76 9, 74 19, 62 27 Z" fill="#FB7185" fillOpacity="0.92" stroke="#9F1239" strokeWidth="2" />
          <path d="M34 14 L50 14" stroke="#9F1239" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'scarf':
      return (
        <svg viewBox="0 0 80 28" aria-hidden="true" className="pointer-events-none absolute bottom-[22%] left-1/2 -translate-x-1/2 w-[66%] drop-shadow-sm">
          <rect x="10" y="6" width="60" height="11" rx="5.5" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <rect x="52" y="13" width="12" height="14" rx="3" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />
        </svg>
      );
    case 'bowtie':
      return (
        <svg viewBox="0 0 70 28" aria-hidden="true" className="pointer-events-none absolute bottom-[22%] left-1/2 -translate-x-1/2 w-[48%] drop-shadow-sm">
          <polygon points="35,14 10,4 10,24" fill="#287CF5" stroke="#0D2B6B" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="35,14 60,4 60,24" fill="#287CF5" stroke="#0D2B6B" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="35" cy="14" r="5" fill="#FACC15" stroke="#0D2B6B" strokeWidth="2" />
          <circle cx="18" cy="11" r="2" fill="#FFFFFF" />
          <circle cx="52" cy="17" r="2" fill="#FFFFFF" />
        </svg>
      );
    case 'music_notes':
      return (
        <svg viewBox="0 0 80 40" aria-hidden="true" className="pointer-events-none absolute -top-[8%] -right-[10%] w-[44%] drop-shadow-sm accessory-float">
          <path d="M24 28 V10 L46 6 V24" fill="none" stroke="#19C6C5" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="20" cy="28" r="5" fill="#287CF5" />
          <circle cx="42" cy="24" r="5" fill="#FFAB45" />
        </svg>
      );
    case 'headphones':
      return (
        <svg viewBox="0 0 100 66" aria-hidden="true" className="pointer-events-none absolute top-[6%] left-1/2 -translate-x-1/2 w-[90%] drop-shadow-sm">
          <path d="M16 40 C16 8, 84 8, 84 40" fill="none" stroke="#0D2B6B" strokeWidth="6.5" strokeLinecap="round" />
          <rect x="6" y="34" width="16" height="24" rx="7" fill="#19C6C5" stroke="#0D2B6B" strokeWidth="2.5" />
          <rect x="78" y="34" width="16" height="24" rx="7" fill="#19C6C5" stroke="#0D2B6B" strokeWidth="2.5" />
        </svg>
      );
    case 'flower_crown':
      return (
        <svg viewBox="0 0 96 34" aria-hidden="true" className="pointer-events-none absolute -top-[8%] left-1/2 -translate-x-1/2 w-[72%] drop-shadow-sm">
          <path d="M10 22 Q48 12 86 22" fill="none" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" />
          {[22, 40, 56, 74].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={i === 1 || i === 2 ? 15 : 19} r="7" fill={i % 2 === 0 ? '#FFFFFF' : '#FDE047'} stroke={i % 2 === 0 ? '#F472B6' : '#F59E0B'} strokeWidth="1.5" />
              <circle cx={cx} cy={i === 1 || i === 2 ? 15 : 19} r="2.8" fill={i % 2 === 0 ? '#FACC15' : '#FFFFFF'} />
            </g>
          ))}
        </svg>
      );
    case 'graduation_cap':
      return (
        <svg viewBox="0 0 96 46" aria-hidden="true" className="pointer-events-none absolute -top-[20%] left-1/2 -translate-x-1/2 w-[74%] drop-shadow-sm">
          <polygon points="48,6 88,20 48,34 8,20" fill="#0D2B6B" stroke="#1E3A8A" strokeWidth="2" strokeLinejoin="round" />
          <path d="M26 26 V36 Q48 44 70 36 V26" fill="#173E8C" stroke="#0D2B6B" strokeWidth="2" />
          <path d="M80 22 V38" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
          <circle cx="80" cy="40" r="3.5" fill="#FACC15" />
        </svg>
      );
    case 'wizard_hat':
      return (
        <svg viewBox="0 0 80 54" aria-hidden="true" className="pointer-events-none absolute -top-[28%] left-1/2 -translate-x-1/2 w-[58%] drop-shadow-sm accessory-float">
          <ellipse cx="40" cy="44" rx="34" ry="7" fill="#4F46E5" stroke="#1E1B4B" strokeWidth="2" />
          <path d="M18 43 L44 6 L62 43 Z" fill="#6366F1" stroke="#1E1B4B" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="42" cy="24" r="2.8" fill="#FACC15" />
          <circle cx="34" cy="34" r="2.2" fill="#FDE047" />
        </svg>
      );
    case 'halo':
      return (
        <svg viewBox="0 0 76 26" aria-hidden="true" className="pointer-events-none absolute -top-[22%] left-1/2 -translate-x-1/2 w-[58%] accessory-float">
          <ellipse cx="38" cy="13" rx="28" ry="7" fill="none" stroke="#FACC15" strokeWidth="5" opacity="0.95" />
          <ellipse cx="38" cy="13" rx="28" ry="7" fill="none" stroke="#FEF08A" strokeWidth="2" />
        </svg>
      );
    default:
      return null;
  }
}
