import React from 'react';
import type { CardThemeId } from '../../core/types';

interface ThemeBackdropProps {
  theme: CardThemeId;
}

const AMBIENT_PARTICLES: Record<CardThemeId, Array<{ left: string; delay: string; duration: string; icon: string }>> = {
  sakura: [
    { left: '12%', delay: '0s', duration: '12s', icon: '🌸' },
    { left: '46%', delay: '3.2s', duration: '14s', icon: '✨' },
    { left: '78%', delay: '1.5s', duration: '11.5s', icon: '🌸' },
    { left: '92%', delay: '4.5s', duration: '13s', icon: '⭐' },
  ],
  pokemon: [
    { left: '15%', delay: '0.5s', duration: '11s', icon: '⚡' },
    { left: '52%', delay: '2.5s', duration: '13s', icon: '✨' },
    { left: '84%', delay: '1.2s', duration: '12s', icon: '⭐' },
  ],
  classic: [
    { left: '18%', delay: '0s', duration: '14s', icon: '✨' },
    { left: '65%', delay: '2.8s', duration: '13s', icon: '⭐' },
  ],
};

export const ThemeBackdrop: React.FC<ThemeBackdropProps> = ({ theme }) => {
  const particles = AMBIENT_PARTICLES[theme];

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Soft top-right radial vignette glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            theme === 'sakura'
              ? 'radial-gradient(circle at 72% 45%, rgba(244,114,182,0.18), transparent 60%)'
              : theme === 'pokemon'
                ? 'radial-gradient(circle at 72% 45%, rgba(56,189,248,0.18), transparent 60%)'
                : 'radial-gradient(circle at 72% 45%, rgba(251,191,36,0.12), transparent 60%)',
        }}
      />

      {/* Subtle ambient drifting icons */}
      {particles.map((p, idx) => (
        <span
          key={`${theme}-${idx}`}
          className="animate-drift-petal absolute top-0 text-base sm:text-lg opacity-45"
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        >
          {p.icon}
        </span>
      ))}
    </div>
  );
};
