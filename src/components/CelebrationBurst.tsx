import { useEffect } from 'react';

interface CelebrationBurstProps {
  active: boolean;
  onDone?: () => void;
}

const PARTICLES = [
  { x: -110, y: -90, r: -28, color: '#FFAB45', size: 12, delay: 0 },
  { x: 105, y: -95, r: 35, color: '#19C6C5', size: 14, delay: 0.03 },
  { x: -70, y: -125, r: 18, color: '#287CF5', size: 10, delay: 0.05 },
  { x: 75, y: -120, r: -22, color: '#FACC15', size: 11, delay: 0.02 },
  { x: -140, y: -35, r: -45, color: '#19C6C5', size: 10, delay: 0.04 },
  { x: 135, y: -30, r: 40, color: '#FFAB45', size: 12, delay: 0.01 },
  { x: -30, y: -140, r: 12, color: '#F472B6', size: 10, delay: 0.06 },
  { x: 35, y: -135, r: -15, color: '#287CF5', size: 12, delay: 0.03 },
  { x: -90, y: 20, r: 30, color: '#FACC15', size: 9, delay: 0.07 },
  { x: 92, y: 25, r: -30, color: '#F472B6', size: 9, delay: 0.05 },
  { x: 0, y: -150, r: 0, color: '#FFAB45', size: 14, delay: 0 },
  { x: -50, y: -70, r: 50, color: '#19C6C5', size: 8, delay: 0.08 },
];

export function CelebrationBurst({ active, onDone }: CelebrationBurstProps) {
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => {
      onDone?.();
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [active, onDone]);

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-none flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      <div className="relative w-2 h-2">
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="celebration-particle absolute block rounded-sm"
            style={{
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              animationDelay: `${p.delay}s`,
              '--tx': `${p.x}px`,
              '--ty': `${p.y}px`,
              '--rot': `${p.r}deg`,
            } as React.CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}
