import { useEffect, useState } from 'react';
import { BRAND_ASSETS, OGO_SPRITE_ASSETS } from '../data/assets';

export type OgoState =
  | 'idle'
  | 'greeting'
  | 'happy'
  | 'thinking'
  | 'encouraging'
  | 'celebrating'
  | 'speaking'
  | 'startLesson'
  | 'lessonComplete'
  | 'levelUp';

export type OgoVariant = 'default' | 'explorer' | 'scientist' | 'athlete';

export type OgoSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface OgoCharacterProps {
  state?: OgoState;
  variant?: OgoVariant;
  size?: OgoSize;
  interactive?: boolean;
  uiLang?: 'tr' | 'en';
  message?: string | null;
  alt?: string;
  className?: string;
  onTap?: () => void;
}

const SIZE_CLASSES: Record<OgoSize, string> = {
  xs: 'w-12 h-12',
  sm: 'w-16 h-16',
  md: 'w-22 h-22',
  lg: 'w-28 h-28',
  xl: 'w-36 h-36',
  '2xl': 'w-44 h-44 sm:w-52 sm:h-52',
};

const STATE_ANIMATION: Record<OgoState, string> = {
  idle: 'ogo-idle',
  greeting: 'ogo-greeting',
  happy: 'ogo-happy',
  thinking: 'ogo-thinking',
  encouraging: 'ogo-encouraging',
  celebrating: 'ogo-celebrating',
  speaking: 'ogo-speaking',
  startLesson: 'ogo-start-lesson',
  lessonComplete: 'ogo-lesson-complete',
  levelUp: 'ogo-level-up',
};

const TAP_MESSAGES: Record<OgoVariant, { tr: string[]; en: string[] }> = {
  default: {
    tr: ['Harika gidiyorsun!', 'Birlikte başaracağız!', 'Hadi devam edelim!'],
    en: ['You are doing great!', 'We got this together!', 'Let us keep going!'],
  },
  explorer: {
    tr: ['Yeni üniteleri keşfet!', 'Haritada sıradaki adım hazır!'],
    en: ['Explore new units!', 'Next stop on the map is ready!'],
  },
  scientist: {
    tr: ['Akıllı tekrar zamanı!', 'Bilimsel tekrar hafızayı güçlendirir!'],
    en: ['Smart review time!', 'Spaced repetition boosts memory!'],
  },
  athlete: {
    tr: ['Günlük serini koru!', 'Hedefine doğru koşuyorsun!'],
    en: ['Keep your streak alive!', 'Sprinting toward your daily goal!'],
  },
};

let spritesPreloaded = false;
function preloadCoreSprites() {
  if (spritesPreloaded || typeof window === 'undefined') return;
  spritesPreloaded = true;
  const urls = [
    ...Object.values(OGO_SPRITE_ASSETS.states),
    ...Object.values(OGO_SPRITE_ASSETS.variants),
  ];
  for (const url of urls) {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  }
}

export function OgoCharacter({
  state = 'idle',
  variant = 'default',
  size = 'md',
  interactive = false,
  uiLang = 'tr',
  message = null,
  alt = 'Ogo',
  className = '',
  onTap,
}: OgoCharacterProps) {
  const [tapActive, setTapActive] = useState(false);
  const [tapCaption, setTapCaption] = useState<string | null>(null);
  const [spriteSrcError, setSpriteSrcError] = useState<string | null>(null);

  useEffect(() => {
    preloadCoreSprites();
  }, []);

  useEffect(() => {
    if (!tapActive) return;
    const timer = window.setTimeout(() => setTapActive(false), 620);
    return () => window.clearTimeout(timer);
  }, [tapActive]);

  useEffect(() => {
    if (!tapCaption) return;
    const timer = window.setTimeout(() => setTapCaption(null), 2200);
    return () => window.clearTimeout(timer);
  }, [tapCaption]);

  const effectiveState: OgoState = tapActive ? 'happy' : state;
  const activeCaption = tapCaption || message;

  const spriteUrl =
    variant !== 'default'
      ? OGO_SPRITE_ASSETS.variants[variant]
      : OGO_SPRITE_ASSETS.states[effectiveState];

  const resolvedSrc = spriteSrcError === spriteUrl ? BRAND_ASSETS.ogo : spriteUrl;

  function handleClick() {
    if (!interactive && !onTap) return;
    setTapActive(true);
    if (interactive) {
      const lines = TAP_MESSAGES[variant][uiLang];
      setTapCaption(lines[Math.floor(Math.random() * lines.length)]);
    }
    onTap?.();
  }

  const showAura =
    effectiveState === 'speaking' ||
    effectiveState === 'celebrating' ||
    effectiveState === 'happy' ||
    effectiveState === 'lessonComplete' ||
    effectiveState === 'levelUp';

  const auraColor =
    effectiveState === 'levelUp' || effectiveState === 'lessonComplete' || effectiveState === 'celebrating'
      ? 'border-[#FFAB45]/55'
      : effectiveState === 'happy'
        ? 'border-[#16A34A]/50'
        : 'border-[#19C6C5]/55';

  const content = (
    <div
      className={`relative inline-flex items-center justify-center select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      {activeCaption && (
        <div
          role="status"
          className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap rounded-xl bg-[#0D2B6B] px-2.5 py-1 text-[11px] font-semibold text-white shadow-md lesson-caption-in"
        >
          {activeCaption}
          <span
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-[#0D2B6B]"
            aria-hidden="true"
          />
        </div>
      )}

      {showAura && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-1 rounded-full border-2 ogo-aura-pulse ${auraColor}`}
        />
      )}

      <div className={`w-full h-full flex items-center justify-center ${STATE_ANIMATION[effectiveState]}`}>
        <img
          src={resolvedSrc}
          alt={alt}
          decoding="async"
          onError={() => setSpriteSrcError(spriteUrl)}
          className={`w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(13,43,107,0.18)] ${
            resolvedSrc === BRAND_ASSETS.ogo ? 'rounded-full object-cover' : ''
          }`}
        />
      </div>
    </div>
  );

  if (interactive || onTap) {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={alt}
        className="inline-flex items-center justify-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#287CF5] cursor-pointer transition-transform duration-150 active:scale-95"
      >
        {content}
      </button>
    );
  }

  return content;
}
