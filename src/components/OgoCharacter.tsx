import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  accessory?: string;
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

const STATE_MOTION: Record<
  OgoState,
  {
    animate: {
      y?: number[];
      rotate?: number[];
      scaleX?: number[];
      scaleY?: number[];
    };
    duration: number;
    repeat?: number;
  }
> = {
  idle: {
    animate: { y: [0, -4, 0], scaleX: [1, 1.015, 1], scaleY: [1, 0.988, 1] },
    duration: 3.1,
    repeat: Infinity,
  },
  greeting: {
    animate: { y: [0, -6, 0, -3, 0], rotate: [0, -5, 4.5, -2, 0] },
    duration: 2.2,
    repeat: Infinity,
  },
  happy: {
    animate: { y: [0, -14, 1, -6, 0], scaleX: [1, 0.94, 1.07, 0.98, 1], scaleY: [1, 1.08, 0.93, 1.03, 1] },
    duration: 0.68,
    repeat: 0,
  },
  thinking: {
    animate: { rotate: [0, -6, -3, 3, 0], y: [0, -2, -2, 0] },
    duration: 2.4,
    repeat: Infinity,
  },
  encouraging: {
    animate: { y: [0, -4, 0], rotate: [0, -3, 3, 0], scaleX: [1, 1.02, 1] },
    duration: 2.1,
    repeat: Infinity,
  },
  celebrating: {
    animate: { y: [0, -13, 1, -8, 0], rotate: [0, -5, 5, -2, 0], scaleX: [1, 0.94, 1.06, 0.97, 1], scaleY: [1, 1.08, 0.93, 1.04, 1] },
    duration: 1.25,
    repeat: Infinity,
  },
  speaking: {
    animate: { y: [0, -3, 0, -2, 0], scaleX: [1, 1.04, 0.98, 1.02, 1], scaleY: [1, 0.97, 1.04, 0.99, 1] },
    duration: 0.56,
    repeat: Infinity,
  },
  startLesson: {
    animate: { y: [0, -7, 0], scaleX: [1, 0.97, 1.03, 1], scaleY: [1, 1.04, 0.97, 1] },
    duration: 2.0,
    repeat: Infinity,
  },
  lessonComplete: {
    animate: { y: [0, -12, 0, -6, 0], rotate: [0, -4, 4, 0], scaleX: [1, 0.95, 1.06, 1], scaleY: [1, 1.06, 0.95, 1] },
    duration: 1.45,
    repeat: Infinity,
  },
  levelUp: {
    animate: { y: [0, -16, 1, -9, 0], scaleX: [1, 0.92, 1.08, 1], scaleY: [1, 1.1, 0.92, 1] },
    duration: 1.35,
    repeat: Infinity,
  },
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
  accessory = 'none',
  size = 'md',
  interactive = false,
  uiLang = 'tr',
  message = null,
  alt = 'Ogo',
  className = '',
  onTap,
}: OgoCharacterProps) {
  const [tapBurstKey, setTapBurstKey] = useState(0);
  const [tapActive, setTapActive] = useState(false);
  const [tapCaption, setTapCaption] = useState<string | null>(null);
  const [spriteSrcError, setSpriteSrcError] = useState<string | null>(null);

  useEffect(() => {
    preloadCoreSprites();
  }, []);

  useEffect(() => {
    if (!tapActive) return;
    const timer = window.setTimeout(() => setTapActive(false), 700);
    return () => window.clearTimeout(timer);
  }, [tapActive]);

  useEffect(() => {
    if (!tapCaption) return;
    const timer = window.setTimeout(() => setTapCaption(null), 2200);
    return () => window.clearTimeout(timer);
  }, [tapCaption]);

  const effectiveState: OgoState = tapActive ? 'happy' : state;
  const activeCaption = tapCaption || message;
  const motionSpec = STATE_MOTION[effectiveState];

  const spriteUrl =
    variant !== 'default'
      ? OGO_SPRITE_ASSETS.variants[variant]
      : OGO_SPRITE_ASSETS.states[effectiveState];

  const resolvedSrc = spriteSrcError === spriteUrl ? BRAND_ASSETS.ogo : spriteUrl;

  function handleClick() {
    if (!interactive && !onTap) return;
    setTapActive(true);
    setTapBurstKey((k) => k + 1);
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

  const showSparkles =
    effectiveState === 'celebrating' ||
    effectiveState === 'lessonComplete' ||
    effectiveState === 'levelUp' ||
    tapActive;

  const auraColor =
    effectiveState === 'levelUp' || effectiveState === 'lessonComplete' || effectiveState === 'celebrating'
      ? 'border-[#FFAB45]/65'
      : effectiveState === 'happy'
        ? 'border-[#16A34A]/55'
        : 'border-[#19C6C5]/65';

  const content = (
    <div
      className={`relative inline-flex items-center justify-center select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      <AnimatePresence>
        {activeCaption && (
          <motion.div
            key={activeCaption}
            role="status"
            initial={{ opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
            className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap rounded-xl bg-[#0D2B6B] px-2.5 py-1 text-[11px] font-semibold text-white shadow-md"
          >
            {activeCaption}
            <span
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-[#0D2B6B]"
              aria-hidden="true"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Concentric radiating rings for speaking & celebration */}
      {showAura && (
        <>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-1 rounded-full border-2 map-beacon-ring ${auraColor}`}
          />
          {effectiveState === 'speaking' && (
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-1 rounded-full border-2 map-beacon-ring ${auraColor}`}
              style={{ animationDelay: '0.6s' }}
            />
          )}
        </>
      )}

      {/* Orbiting celebratory star sparkles */}
      {showSparkles && (
        <div className="pointer-events-none absolute -inset-2 z-20" aria-hidden="true">
          {[
            { top: '2%', left: '8%', color: '#FFAB45', delay: 0, size: 12 },
            { top: '6%', right: '4%', color: '#19C6C5', delay: 0.35, size: 10 },
            { bottom: '18%', left: '-4%', color: '#FACC15', delay: 0.6, size: 9 },
          ].map((s, idx) => (
            <svg
              key={idx}
              viewBox="0 0 24 24"
              className="absolute ambient-star-glint"
              style={{
                top: s.top,
                left: s.left,
                right: s.right,
                bottom: s.bottom,
                width: `${s.size}px`,
                height: `${s.size}px`,
                color: s.color,
                animationDelay: `${s.delay}s`,
                animationDuration: '1.6s',
              }}
              fill="currentColor"
            >
              <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" />
            </svg>
          ))}
        </div>
      )}

      {/* Expressive squash-and-stretch spring body */}
      <motion.div
        key={`${effectiveState}-${tapBurstKey}`}
        animate={motionSpec.animate}
        transition={{
          duration: motionSpec.duration,
          repeat: motionSpec.repeat,
          ease: 'easeInOut',
        }}
        style={{ transformOrigin: '50% 88%' }}
        className="relative w-full h-full flex items-center justify-center"
      >
        <img
          src={resolvedSrc}
          alt={alt}
          decoding="async"
          onError={() => setSpriteSrcError(spriteUrl)}
          className={`w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(13,43,107,0.2)] ${
            resolvedSrc === BRAND_ASSETS.ogo ? 'rounded-full object-cover' : ''
          }`}
        />
        {accessory === 'crown' && (
          <svg
            viewBox="0 0 64 36"
            aria-hidden="true"
            className="pointer-events-none absolute -top-[14%] left-1/2 -translate-x-1/2 w-[52%] drop-shadow-sm accessory-float"
          >
            <path d="M6 30 L12 10 L26 20 L32 6 L38 20 L52 10 L58 30 Z" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="32" cy="18" r="3" fill="#287CF5" />
          </svg>
        )}
        {accessory === 'party_hat' && (
          <svg
            viewBox="0 0 64 46"
            aria-hidden="true"
            className="pointer-events-none absolute -top-[20%] left-1/2 -translate-x-1/2 w-[48%] drop-shadow-sm accessory-float"
          >
            <polygon points="32,4 14,40 50,40" fill="#287CF5" stroke="#0D2B6B" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="32" cy="5" r="4" fill="#FFAB45" />
            <path d="M22 28 L42 28" stroke="#FFAB45" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        )}
        {accessory === 'star_glasses' && (
          <svg viewBox="0 0 80 30" aria-hidden="true" className="pointer-events-none absolute top-[28%] left-1/2 -translate-x-1/2 w-[62%] drop-shadow-sm">
            <polygon points="20,4 24,12 33,13 26,19 28,27 20,23 12,27 14,19 7,13 16,12" fill="#FACC15" fillOpacity="0.88" stroke="#0D2B6B" strokeWidth="2" />
            <polygon points="60,4 64,12 73,13 66,19 68,27 60,23 52,27 54,19 47,13 56,12" fill="#FACC15" fillOpacity="0.88" stroke="#0D2B6B" strokeWidth="2" />
            <path d="M32 15 L48 15" stroke="#0D2B6B" strokeWidth="3" strokeLinecap="round" />
          </svg>
        )}
        {accessory === 'scarf' && (
          <svg viewBox="0 0 80 28" aria-hidden="true" className="pointer-events-none absolute bottom-[22%] left-1/2 -translate-x-1/2 w-[66%] drop-shadow-sm">
            <rect x="10" y="6" width="60" height="11" rx="5.5" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
            <rect x="52" y="13" width="12" height="14" rx="3" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />
          </svg>
        )}
        {accessory === 'music_notes' && (
          <svg
            viewBox="0 0 80 40"
            aria-hidden="true"
            className="pointer-events-none absolute -top-[8%] -right-[10%] w-[44%] drop-shadow-sm accessory-float"
          >
            <path d="M24 28 V10 L46 6 V24" fill="none" stroke="#19C6C5" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="20" cy="28" r="5" fill="#287CF5" />
            <circle cx="42" cy="24" r="5" fill="#FFAB45" />
          </svg>
        )}
      </motion.div>
    </div>
  );

  if (interactive || onTap) {
    return (
      <motion.button
        type="button"
        onClick={handleClick}
        aria-label={alt}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.9, rotate: -4 }}
        transition={{ type: 'spring', stiffness: 450, damping: 20 }}
        className="inline-flex items-center justify-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#287CF5] cursor-pointer"
      >
        {content}
      </motion.button>
    );
  }

  return content;
}
