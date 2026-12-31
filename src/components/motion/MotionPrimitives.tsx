import { useEffect, useState, type ReactNode } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

export const SPRING_PLAYFUL = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 22,
  mass: 0.8,
};

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 500,
  damping: 30,
};

export const SPRING_SOFT = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 24,
};

export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface PageTransitionProps {
  pageKey: string;
  children: ReactNode;
  className?: string;
}

export function PageTransition({ pageKey, children, className = '' }: PageTransitionProps) {
  return (
    <motion.div
      key={pageKey}
      initial={{ opacity: 0, y: 14, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.99 }}
      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
}

export function StaggerGroup({
  children,
  className = '',
  delay = 0.03,
  stagger = 0.06,
}: StaggerGroupProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            delayChildren: delay,
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16, scale: 0.97 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.38, ease: EASE_OUT_EXPO },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({
  value,
  className = '',
  suffix = '',
  prefix = '',
}: {
  value: number;
  className?: string;
  suffix?: string;
  prefix?: string;
}) {
  const spring = useSpring(value, { stiffness: 120, damping: 20, mass: 0.7 });
  const rounded = useTransform(spring, (latest) => Math.round(latest));
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  useEffect(() => {
    return rounded.on('change', (v) => setDisplay(v));
  }, [rounded]);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export type AmbientTheme = 'sparkles' | 'petals' | 'stars' | 'bubbles' | 'notes';

interface AmbientParticleDef {
  id: number;
  left: string;
  top: string;
  size: number;
  delay: number;
  duration: number;
  color: string;
  driftX: number;
  driftY: number;
}

const AMBIENT_PRESETS: Record<AmbientTheme, AmbientParticleDef[]> = {
  sparkles: [
    { id: 1, left: '8%', top: '20%', size: 10, delay: 0, duration: 3.4, color: 'rgba(255,255,255,0.75)', driftX: 6, driftY: -12 },
    { id: 2, left: '22%', top: '76%', size: 7, delay: 0.8, duration: 4.1, color: 'rgba(255,171,69,0.7)', driftX: -5, driftY: -10 },
    { id: 3, left: '54%', top: '16%', size: 8, delay: 1.4, duration: 3.8, color: 'rgba(25,198,197,0.7)', driftX: 8, driftY: -14 },
    { id: 4, left: '78%', top: '28%', size: 12, delay: 0.4, duration: 4.5, color: 'rgba(255,255,255,0.65)', driftX: -6, driftY: -10 },
    { id: 5, left: '90%', top: '72%', size: 8, delay: 1.9, duration: 3.6, color: 'rgba(250,204,21,0.75)', driftX: 4, driftY: -12 },
    { id: 6, left: '42%', top: '82%', size: 6, delay: 2.2, duration: 4.2, color: 'rgba(255,255,255,0.55)', driftX: 5, driftY: -9 },
  ],
  petals: [
    { id: 1, left: '10%', top: '18%', size: 11, delay: 0, duration: 6.2, color: 'rgba(255,182,193,0.78)', driftX: 16, driftY: 22 },
    { id: 2, left: '28%', top: '12%', size: 9, delay: 1.2, duration: 5.5, color: 'rgba(253,224,71,0.68)', driftX: -12, driftY: 24 },
    { id: 3, left: '66%', top: '14%', size: 10, delay: 0.5, duration: 6.8, color: 'rgba(255,255,255,0.82)', driftX: 14, driftY: 20 },
    { id: 4, left: '84%', top: '24%', size: 8, delay: 2.1, duration: 5.8, color: 'rgba(134,239,172,0.7)', driftX: -14, driftY: 22 },
    { id: 5, left: '48%', top: '10%', size: 9, delay: 3.0, duration: 6.4, color: 'rgba(254,205,211,0.72)', driftX: 10, driftY: 26 },
  ],
  stars: [
    { id: 1, left: '12%', top: '18%', size: 11, delay: 0.2, duration: 2.8, color: 'rgba(250,204,21,0.9)', driftX: 2, driftY: -5 },
    { id: 2, left: '26%', top: '34%', size: 7, delay: 1.1, duration: 3.2, color: 'rgba(255,255,255,0.9)', driftX: -2, driftY: -4 },
    { id: 3, left: '72%', top: '16%', size: 12, delay: 0.6, duration: 2.6, color: 'rgba(253,224,71,0.85)', driftX: 3, driftY: -5 },
    { id: 4, left: '88%', top: '32%', size: 9, delay: 1.7, duration: 3.4, color: 'rgba(196,181,253,0.9)', driftX: -2, driftY: -4 },
    { id: 5, left: '50%', top: '12%', size: 8, delay: 0.9, duration: 3.0, color: 'rgba(255,255,255,0.85)', driftX: 2, driftY: -3 },
  ],
  bubbles: [
    { id: 1, left: '14%', top: '82%', size: 14, delay: 0, duration: 5.2, color: 'rgba(255,255,255,0.55)', driftX: 10, driftY: -38 },
    { id: 2, left: '34%', top: '88%', size: 9, delay: 1.3, duration: 4.5, color: 'rgba(25,198,197,0.4)', driftX: -8, driftY: -42 },
    { id: 3, left: '68%', top: '84%', size: 16, delay: 0.7, duration: 5.8, color: 'rgba(255,255,255,0.5)', driftX: 12, driftY: -44 },
    { id: 4, left: '86%', top: '80%', size: 11, delay: 2.0, duration: 4.8, color: 'rgba(40,124,245,0.28)', driftX: -10, driftY: -36 },
  ],
  notes: [
    { id: 1, left: '16%', top: '76%', size: 18, delay: 0, duration: 2.9, color: '#287CF5', driftX: -12, driftY: -44 },
    { id: 2, left: '42%', top: '82%', size: 16, delay: 0.7, duration: 3.2, color: '#FFAB45', driftX: 14, driftY: -50 },
    { id: 3, left: '72%', top: '78%', size: 19, delay: 1.3, duration: 3.0, color: '#19C6C5', driftX: -10, driftY: -46 },
    { id: 4, left: '86%', top: '72%', size: 15, delay: 1.9, duration: 2.7, color: '#EC4899', driftX: 8, driftY: -40 },
  ],
};

export function AmbientParticles({
  theme = 'sparkles',
  active = true,
}: {
  theme?: AmbientTheme;
  active?: boolean;
}) {
  if (!active) return null;
  const items = AMBIENT_PRESETS[theme];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {items.map((p) => {
        if (theme === 'notes') {
          return (
            <svg
              key={p.id}
              viewBox="0 0 24 24"
              className="absolute ambient-note-rise"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                color: p.color,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`,
                '--dx': `${p.driftX}px`,
                '--dy': `${p.driftY}px`,
              } as React.CSSProperties}
              fill="currentColor"
            >
              <path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" />
            </svg>
          );
        }

        if (theme === 'stars' || theme === 'sparkles') {
          return (
            <svg
              key={p.id}
              viewBox="0 0 24 24"
              className="absolute ambient-star-glint"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                color: p.color,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`,
                '--dx': `${p.driftX}px`,
                '--dy': `${p.driftY}px`,
              } as React.CSSProperties}
              fill="currentColor"
            >
              <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" />
            </svg>
          );
        }

        return (
          <span
            key={p.id}
            className={`absolute block ambient-mote-drift ${
              theme === 'bubbles'
                ? 'rounded-full border border-white/80 backdrop-blur-[1px]'
                : 'rounded-full'
            }`}
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: theme === 'petals' ? `${Math.round(p.size * 0.68)}px` : `${p.size}px`,
              backgroundColor: p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              '--dx': `${p.driftX}px`,
              '--dy': `${p.driftY}px`,
            } as React.CSSProperties}
          />
        );
      })}
    </div>
  );
}

export function ShimmerProgressBar({
  percent,
  colorClass = 'from-[#287CF5] to-[#19C6C5]',
  heightClass = 'h-3',
  trackClass = 'bg-[#EAF2FD]',
}: {
  percent: number;
  colorClass?: string;
  heightClass?: string;
  trackClass?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className={`w-full ${heightClass} ${trackClass} rounded-full overflow-hidden`}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
        className={`relative h-full bg-gradient-to-r ${colorClass} rounded-full overflow-hidden`}
      >
        {clamped > 0 && (
          <span
            aria-hidden="true"
            className="progress-shimmer-sheen absolute inset-0 pointer-events-none"
          />
        )}
      </motion.div>
    </div>
  );
}
