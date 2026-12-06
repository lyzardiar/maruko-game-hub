import React from 'react';
import type { CardThemeId } from '../core/types';
import type { Suit } from './cardThemes';
import { CARD_THEMES } from './cardThemes';

interface CardBackSvgProps {
  theme: CardThemeId;
  className?: string;
}

export const CardBackSvg: React.FC<CardBackSvgProps> = ({ theme, className = 'w-full h-full' }) => {
  if (theme === 'pokemon') {
    return (
      <svg viewBox="0 0 120 168" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="pk-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
          <linearGradient id="pk-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="112" height="160" rx="12" fill="url(#pk-bg)" stroke="#facc15" strokeWidth="4" />
        <circle cx="60" cy="84" r="42" fill="#f8fafc" stroke="#1e293b" strokeWidth="4" />
        <path d="M 18 84 A 42 42 0 0 1 102 84 Z" fill="url(#pk-top)" stroke="#1e293b" strokeWidth="3" />
        <rect x="18" y="79" width="84" height="10" fill="#1e293b" />
        <circle cx="60" cy="84" r="14" fill="#f8fafc" stroke="#1e293b" strokeWidth="4" />
        <circle cx="60" cy="84" r="6" fill="#fde047" />
        {/* Sparkles */}
        <circle cx="24" cy="24" r="3" fill="#fde047" opacity="0.85" />
        <circle cx="96" cy="24" r="3" fill="#fde047" opacity="0.85" />
        <circle cx="24" cy="144" r="3" fill="#fde047" opacity="0.85" />
        <circle cx="96" cy="144" r="3" fill="#fde047" opacity="0.85" />
      </svg>
    );
  }

  if (theme === 'sakura') {
    return (
      <svg viewBox="0 0 120 168" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="sk-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="55%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <linearGradient id="sk-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="112" height="160" rx="12" fill="url(#sk-bg)" stroke="url(#sk-gold)" strokeWidth="4" />
        <rect x="12" y="12" width="96" height="144" rx="8" fill="none" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="4 3" />
        {/* Magic Circle */}
        <circle cx="60" cy="84" r="36" fill="none" stroke="#fef08a" strokeWidth="2.2" />
        <circle cx="60" cy="84" r="28" fill="none" stroke="#fbcfe8" strokeWidth="1.2" />
        {/* 8-point magic star */}
        <polygon
          points="60,50 67,74 91,84 67,94 60,118 53,94 29,84 53,74"
          fill="#fef08a"
          opacity="0.92"
        />
        <circle cx="60" cy="84" r="9" fill="#ec4899" stroke="#fef08a" strokeWidth="2" />
        {/* Top & bottom crescent/wing accents */}
        <path d="M 46 28 Q 60 18 74 28" fill="none" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 46 140 Q 60 150 74 140" fill="none" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  // Classic royal pattern
  return (
    <svg viewBox="0 0 120 168" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cl-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="100%" stopColor="#312e81" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="112" height="160" rx="12" fill="url(#cl-bg)" stroke="#f8fafc" strokeWidth="4" />
      <rect x="12" y="12" width="96" height="144" rx="8" fill="none" stroke="#fbbf24" strokeWidth="2" />
      <polygon points="60,28 96,84 60,140 24,84" fill="#1e40af" stroke="#fbbf24" strokeWidth="2" />
      <polygon points="60,46 82,84 60,122 38,84" fill="#3b82f6" opacity="0.45" />
      {/* Crown emblem */}
      <path d="M 44 92 L 48 74 L 56 83 L 60 71 L 64 83 L 72 74 L 76 92 Z" fill="#fde047" />
      <rect x="44" y="94" width="32" height="4" rx="2" fill="#f59e0b" />
    </svg>
  );
};

interface CardCenterArtProps {
  theme: CardThemeId;
  suit?: Suit;
  rankLabel: string;
  isJoker?: boolean;
  jokerKind?: 'small' | 'big';
}

export const CardCenterArt: React.FC<CardCenterArtProps> = ({
  theme,
  suit,
  rankLabel,
  isJoker,
  jokerKind,
}) => {
  if (isJoker) {
    if (theme === 'pokemon') {
      return (
        <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
          <circle cx="40" cy="40" r="32" fill="#f8fafc" stroke="#312e81" strokeWidth="3.5" />
          <path d="M 8 40 A 32 32 0 0 1 72 40 Z" fill={jokerKind === 'big' ? '#9333ea' : '#ec4899'} />
          <circle cx="24" cy="24" r="7" fill="#f472b6" opacity="0.85" />
          <circle cx="56" cy="24" r="7" fill="#f472b6" opacity="0.85" />
          <rect x="8" y="36" width="64" height="8" fill="#1e1b4b" />
          <circle cx="40" cy="40" r="10" fill="#fef08a" stroke="#1e1b4b" strokeWidth="3" />
        </svg>
      );
    }
    if (theme === 'sakura') {
      return (
        <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
          <circle cx="40" cy="40" r="32" fill="#fdf2f8" stroke="#f59e0b" strokeWidth="3" />
          <polygon
            points="40,12 47,32 68,40 47,48 40,68 33,48 12,40 33,32"
            fill={jokerKind === 'big' ? '#f59e0b' : '#ec4899'}
          />
          <circle cx="40" cy="40" r="9" fill="#fef08a" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
        <circle cx="40" cy="40" r="32" fill={jokerKind === 'big' ? '#fef3c7' : '#e0e7ff'} stroke="#f59e0b" strokeWidth="3" />
        <path d="M 20 52 L 26 26 L 40 38 L 54 26 L 60 52 Z" fill={jokerKind === 'big' ? '#e11d48' : '#4f46e5'} />
        <circle cx="26" cy="24" r="4" fill="#f59e0b" />
        <circle cx="40" cy="18" r="5" fill="#f59e0b" />
        <circle cx="54" cy="24" r="4" fill="#f59e0b" />
      </svg>
    );
  }

  if (!suit) return null;
  const suitMeta = CARD_THEMES[theme].suits[suit];
  const isFaceCard = ['A', 'J', 'Q', 'K'].includes(rankLabel);

  if (theme === 'pokemon') {
    return (
      <svg viewBox="0 0 84 84" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
        <circle
          cx="42"
          cy="42"
          r="34"
          fill={suitMeta.bgTint}
          stroke={suitMeta.borderTint}
          strokeWidth={isFaceCard ? '4' : '2.5'}
        />
        {suit === 'spades' && (
          /* Cute Electric Buddy Emblem */
          <g>
            <path d="M 26 30 L 18 14 L 35 24 Z" fill="#facc15" stroke="#92400e" strokeWidth="2" />
            <path d="M 58 30 L 66 14 L 49 24 Z" fill="#facc15" stroke="#92400e" strokeWidth="2" />
            <circle cx="42" cy="46" r="20" fill="#fde047" stroke="#b45309" strokeWidth="2" />
            <circle cx="34" cy="43" r="3" fill="#1e293b" />
            <circle cx="50" cy="43" r="3" fill="#1e293b" />
            <circle cx="28" cy="50" r="4.2" fill="#ef4444" opacity="0.85" />
            <circle cx="56" cy="50" r="4.2" fill="#ef4444" opacity="0.85" />
            <path d="M 38 51 Q 42 55 46 51" fill="none" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
        {suit === 'hearts' && (
          /* Cute Fire Dragon Emblem */
          <g>
            <path d="M 42 14 C 55 24 62 36 58 52 C 54 64 30 64 26 52 C 22 36 29 24 42 14 Z" fill="#fb923c" stroke="#c2410c" strokeWidth="2" />
            <path d="M 42 28 C 49 35 52 44 48 54 C 45 60 39 60 36 54 C 32 44 35 35 42 28 Z" fill="#fef08a" />
            <circle cx="36" cy="44" r="2.6" fill="#1e293b" />
            <circle cx="48" cy="44" r="2.6" fill="#1e293b" />
            <path d="M 38 51 Q 42 54 46 51" fill="none" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
        {suit === 'clubs' && (
          /* Cute Grass Sprout Emblem */
          <g>
            <path d="M 42 28 C 28 14 16 24 28 38" fill="#34d399" stroke="#047857" strokeWidth="2" />
            <path d="M 42 28 C 56 14 68 24 56 38" fill="#10b981" stroke="#047857" strokeWidth="2" />
            <ellipse cx="42" cy="49" rx="19" ry="15" fill="#6ee7b7" stroke="#047857" strokeWidth="2" />
            <circle cx="35" cy="47" r="2.8" fill="#064e3b" />
            <circle cx="49" cy="47" r="2.8" fill="#064e3b" />
            <path d="M 38 54 Q 42 57 46 54" fill="none" stroke="#065f46" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
        {suit === 'diamonds' && (
          /* Cute Water Drop Buddy Emblem */
          <g>
            <path d="M 42 15 C 56 32 62 42 62 50 A 20 20 0 1 1 22 50 C 22 42 28 32 42 15 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
            <circle cx="35" cy="49" r="2.8" fill="#0c4a6e" />
            <circle cx="49" cy="49" r="2.8" fill="#0c4a6e" />
            <ellipse cx="30" cy="40" rx="3" ry="5" fill="#e0f2fe" opacity="0.8" transform="rotate(-20 30 40)" />
            <path d="M 38 56 Q 42 60 46 56" fill="none" stroke="#075985" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
        {isFaceCard && (
          <circle cx="66" cy="18" r="7" fill="#facc15" stroke="#b45309" strokeWidth="1.5" />
        )}
      </svg>
    );
  }

  if (theme === 'sakura') {
    return (
      <svg viewBox="0 0 84 84" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
        <circle
          cx="42"
          cy="42"
          r="34"
          fill={suitMeta.bgTint}
          stroke="#f59e0b"
          strokeWidth={isFaceCard ? '3' : '2'}
          strokeDasharray={isFaceCard ? undefined : '5 3'}
        />
        {suit === 'hearts' && (
          /* Five-petal Sakura Blossom */
          <g transform="translate(42, 42)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M 0 -4 C -10 -16 -9 -27 0 -24 C 9 -27 10 -16 0 -4 Z"
                fill="#f472b6"
                stroke="#be185d"
                strokeWidth="1.2"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="6" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.5" />
          </g>
        )}
        {suit === 'spades' && (
          /* Starlight Wand Emblem */
          <g>
            <polygon
              points="42,14 48,33 68,33 52,45 58,64 42,52 26,64 32,45 16,33 36,33"
              fill="#c084fc"
              stroke="#7e22ce"
              strokeWidth="2"
            />
            <circle cx="42" cy="41" r="7" fill="#fef08a" />
          </g>
        )}
        {suit === 'clubs' && (
          /* Dream Wings Emblem */
          <g>
            <path d="M 42 48 C 28 46 16 34 18 22 C 26 24 34 30 40 38 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
            <path d="M 42 48 C 56 46 68 34 66 22 C 58 24 50 30 44 38 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
            <circle cx="42" cy="48" r="8" fill="#f472b6" stroke="#f59e0b" strokeWidth="2" />
            <circle cx="42" cy="48" r="3" fill="#fef08a" />
          </g>
        )}
        {suit === 'diamonds' && (
          /* Golden Crescent Moon Emblem */
          <g>
            <path
              d="M 52 20 A 24 24 0 1 0 52 64 A 18 18 0 1 1 52 20 Z"
              fill="#fbbf24"
              stroke="#b45309"
              strokeWidth="2"
            />
            <polygon points="56,34 58,40 64,42 58,44 56,50 54,44 48,42 54,40" fill="#f472b6" />
          </g>
        )}
      </svg>
    );
  }

  // Classic crisp suit center art
  return (
    <div className="flex flex-col items-center justify-center">
      <span
        className={`text-4xl sm:text-5xl leading-none select-none ${suitMeta.colorClass}`}
        aria-hidden="true"
      >
        {suitMeta.symbol}
      </span>
      {isFaceCard && (
        <span className="mt-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-300">
          {rankLabel === 'A' ? 'ACE' : rankLabel === 'K' ? 'KING' : rankLabel === 'Q' ? 'QUEEN' : 'JACK'}
        </span>
      )}
    </div>
  );
};
