import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

interface CelebrationBurstProps {
  active: boolean;
  onDone?: () => void;
}

type ParticleShape = 'rect' | 'circle' | 'star' | 'ribbon';

interface BurstParticle {
  id: number;
  originX: string;
  originY: string;
  tx: number;
  ty: number;
  rot: number;
  color: string;
  size: number;
  delay: number;
  duration: number;
  shape: ParticleShape;
}

const PALETTE = [
  '#FFAB45',
  '#19C6C5',
  '#287CF5',
  '#FACC15',
  '#F472B6',
  '#34D399',
  '#A78BFA',
  '#FB7185',
];

function buildParticles(): BurstParticle[] {
  const out: BurstParticle[] = [];
  const shapes: ParticleShape[] = ['rect', 'circle', 'star', 'ribbon'];

  // Center radial fountain burst (22 pieces)
  for (let i = 0; i < 22; i += 1) {
    const angle = (i / 22) * Math.PI * 2 + (i % 2 === 0 ? 0.14 : -0.1);
    const dist = 95 + (i % 4) * 48;
    out.push({
      id: i,
      originX: '50%',
      originY: '50%',
      tx: Math.round(Math.cos(angle) * dist),
      ty: Math.round(Math.sin(angle) * dist - 55),
      rot: (i % 2 === 0 ? 1 : -1) * (160 + (i % 5) * 65),
      color: PALETTE[i % PALETTE.length],
      size: i % 3 === 0 ? 14 : 10,
      delay: (i % 6) * 0.025,
      duration: 1.05 + (i % 3) * 0.18,
      shape: shapes[i % shapes.length],
    });
  }

  // Twin side confetti cannons (10 left + 10 right)
  for (let j = 0; j < 10; j += 1) {
    const spread = 80 + j * 28;
    const lift = -170 - (j % 4) * 55;
    out.push({
      id: 100 + j,
      originX: '8%',
      originY: '62%',
      tx: spread,
      ty: lift,
      rot: 240 + j * 38,
      color: PALETTE[(j + 2) % PALETTE.length],
      size: j % 2 === 0 ? 13 : 9,
      delay: 0.06 + j * 0.03,
      duration: 1.25 + (j % 3) * 0.15,
      shape: shapes[(j + 1) % shapes.length],
    });
    out.push({
      id: 200 + j,
      originX: '92%',
      originY: '62%',
      tx: -spread,
      ty: lift,
      rot: -240 - j * 38,
      color: PALETTE[(j + 4) % PALETTE.length],
      size: j % 2 === 0 ? 13 : 9,
      delay: 0.08 + j * 0.03,
      duration: 1.25 + (j % 3) * 0.15,
      shape: shapes[(j + 3) % shapes.length],
    });
  }

  return out;
}

export function CelebrationBurst({ active, onDone }: CelebrationBurstProps) {
  const particles = useMemo(() => buildParticles(), []);

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => {
      onDone?.();
    }, 1650);
    return () => window.clearTimeout(timer);
  }, [active, onDone]);

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Expanding joyful shockwave rings from center */}
      <motion.span
        initial={{ scale: 0.15, opacity: 0.8 }}
        animate={{ scale: 2.8, opacity: 0 }}
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-full border-4 border-[#FFAB45]/80"
      />
      <motion.span
        initial={{ scale: 0.1, opacity: 0.65 }}
        animate={{ scale: 2.2, opacity: 0 }}
        transition={{ duration: 0.62, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full border-[3px] border-[#19C6C5]/80"
      />

      {particles.map((p) => {
        if (p.shape === 'star') {
          return (
            <svg
              key={p.id}
              viewBox="0 0 24 24"
              className="celebration-particle absolute"
              style={{
                left: p.originX,
                top: p.originY,
                width: `${p.size + 4}px`,
                height: `${p.size + 4}px`,
                color: p.color,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`,
                '--tx': `${p.tx}px`,
                '--ty': `${p.ty}px`,
                '--rot': `${p.rot}deg`,
              } as React.CSSProperties}
              fill="currentColor"
            >
              <path d="M12 2l2.6 6.8L22 9.4l-5.6 4.7 1.8 7.1L12 17.3l-6.2 3.9 1.8-7.1L2 9.4l7.4-.6z" />
            </svg>
          );
        }

        const shapeStyle =
          p.shape === 'circle'
            ? { width: `${p.size}px`, height: `${p.size}px`, borderRadius: '999px' }
            : p.shape === 'ribbon'
              ? { width: `${p.size * 0.45}px`, height: `${p.size * 1.45}px`, borderRadius: '3px' }
              : { width: `${p.size}px`, height: `${p.size}px`, borderRadius: '3px' };

        return (
          <span
            key={p.id}
            className="celebration-particle absolute block"
            style={{
              left: p.originX,
              top: p.originY,
              backgroundColor: p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              '--tx': `${p.tx}px`,
              '--ty': `${p.ty}px`,
              '--rot': `${p.rot}deg`,
              ...shapeStyle,
            } as React.CSSProperties}
          />
        );
      })}
    </div>
  );
}
