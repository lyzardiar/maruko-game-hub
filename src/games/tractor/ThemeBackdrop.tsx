import React from 'react';
import type { CardThemeId } from '../../core/types';

interface ThemeBackdropProps {
  theme: CardThemeId;
}

const AMBIENT_PARTICLES: Record<CardThemeId, Array<{ left: string; delay: string; duration: string; icon: string }>> = {
  sakura: [
    { left: '6%', delay: '0s', duration: '11s', icon: '🌸' },
    { left: '22%', delay: '2.4s', duration: '13s', icon: '✨' },
    { left: '44%', delay: '4.8s', duration: '12s', icon: '🌸' },
    { left: '68%', delay: '1.2s', duration: '10.5s', icon: '⭐' },
    { left: '86%', delay: '3.5s', duration: '12.5s', icon: '🌸' },
  ],
  pokemon: [
    { left: '8%', delay: '0.5s', duration: '10s', icon: '⚡' },
    { left: '28%', delay: '3s', duration: '12s', icon: '✨' },
    { left: '54%', delay: '1.4s', duration: '11s', icon: '🔥' },
    { left: '74%', delay: '4.2s', duration: '13s', icon: '💧' },
    { left: '90%', delay: '2s', duration: '10.5s', icon: '🍃' },
  ],
  classic: [
    { left: '10%', delay: '0s', duration: '13s', icon: '✨' },
    { left: '34%', delay: '3s', duration: '14s', icon: '⭐' },
    { left: '62%', delay: '1.5s', duration: '12s', icon: '👑' },
    { left: '84%', delay: '4s', duration: '13.5s', icon: '✨' },
  ],
};

export const ThemeBackdrop: React.FC<ThemeBackdropProps> = ({ theme }) => {
  const particles = AMBIENT_PARTICLES[theme];

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Subtle center spotlight */}
      <div
        className="absolute inset-0"
        style={{
          background:
            theme === 'sakura'
              ? 'radial-gradient(circle at 50% 48%, rgba(255,241,248,0.22), transparent 65%)'
              : theme === 'pokemon'
                ? 'radial-gradient(circle at 50% 48%, rgba(254,249,195,0.24), transparent 65%)'
                : 'radial-gradient(circle at 50% 48%, rgba(254,243,199,0.14), transparent 65%)',
        }}
      />

      {/* Theme-specific giant watermark centerpiece */}
      {theme === 'sakura' && (
        <svg
          viewBox="0 0 360 360"
          className="animate-slow-spin absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] opacity-[0.14]"
        >
          <circle cx="180" cy="180" r="160" fill="none" stroke="#fef08a" strokeWidth="3" strokeDasharray="12 8" />
          <circle cx="180" cy="180" r="132" fill="none" stroke="#fbcfe8" strokeWidth="2" />
          <polygon
            points="180,26 206,144 334,180 206,216 180,334 154,216 26,180 154,144"
            fill="none"
            stroke="#fef08a"
            strokeWidth="2.5"
          />
        </svg>
      )}

      {theme === 'pokemon' && (
        <svg
          viewBox="0 0 360 360"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] opacity-[0.14]"
        >
          <circle cx="180" cy="180" r="150" fill="none" stroke="#ffffff" strokeWidth="8" />
          <line x1="20" y1="180" x2="340" y2="180" stroke="#ffffff" strokeWidth="8" />
          <circle cx="180" cy="180" r="44" fill="#0ea5e9" stroke="#ffffff" strokeWidth="8" />
        </svg>
      )}

      {theme === 'classic' && (
        <div className="absolute inset-6 sm:inset-10 rounded-[3rem] border-2 border-amber-300/20 shadow-[inset_0_0_80px_rgba(0,0,0,0.35)]" />
      )}

      {/* Drifting ambient particles */}
      {particles.map((p, idx) => (
        <span
          key={`${theme}-${idx}`}
          className="animate-drift-petal absolute top-0 text-lg sm:text-xl opacity-55"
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
