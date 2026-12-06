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
          <radialGradient id="pk-burst" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
          <linearGradient id="pk-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff5f5f" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
          <linearGradient id="pk-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="116" height="164" rx="14" fill="url(#pk-gold)" />
        <rect x="7" y="7" width="106" height="154" rx="10" fill="url(#pk-burst)" />
        {/* Energy rays */}
        <g stroke="#7dd3fc" strokeWidth="1.5" opacity="0.28">
          <line x1="60" y1="84" x2="15" y2="20" />
          <line x1="60" y1="84" x2="105" y2="20" />
          <line x1="60" y1="84" x2="15" y2="148" />
          <line x1="60" y1="84" x2="105" y2="148" />
          <line x1="60" y1="84" x2="60" y2="12" />
          <line x1="60" y1="84" x2="60" y2="156" />
        </g>
        {/* Outer aura */}
        <circle cx="60" cy="84" r="46" fill="none" stroke="#fde047" strokeWidth="1.5" strokeDasharray="5 4" opacity="0.7" />
        {/* Pokeball */}
        <circle cx="60" cy="84" r="38" fill="#f8fafc" stroke="#0f172a" strokeWidth="4" />
        <path d="M 22 84 A 38 38 0 0 1 98 84 Z" fill="url(#pk-top)" stroke="#0f172a" strokeWidth="3" />
        <ellipse cx="44" cy="64" rx="10" ry="5" fill="#ffffff" opacity="0.35" transform="rotate(-24 44 64)" />
        <rect x="22" y="79" width="76" height="10" fill="#0f172a" />
        <circle cx="60" cy="84" r="13" fill="#ffffff" stroke="#0f172a" strokeWidth="4" />
        <circle cx="60" cy="84" r="6" fill="#fde047" />
        {/* Corner stars */}
        <polygon points="22,22 24,27 29,29 24,31 22,36 20,31 15,29 20,27" fill="#fef08a" />
        <polygon points="98,132 100,137 105,139 100,141 98,146 96,141 91,139 96,137" fill="#fef08a" />
      </svg>
    );
  }

  if (theme === 'sakura') {
    return (
      <svg viewBox="0 0 120 168" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="sk-bg" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#f9a8d4" />
            <stop offset="45%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#9333ea" />
          </linearGradient>
          <linearGradient id="sk-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="50%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="116" height="164" rx="14" fill="url(#sk-gold)" />
        <rect x="7" y="7" width="106" height="154" rx="10" fill="url(#sk-bg)" />
        {/* Inner filigree frame */}
        <rect x="13" y="13" width="94" height="142" rx="7" fill="none" stroke="#fef08a" strokeWidth="1.5" />
        <rect x="17" y="17" width="86" height="134" rx="5" fill="none" stroke="#fbcfe8" strokeWidth="0.9" strokeDasharray="3 3" />
        {/* Top & bottom crescent crowns */}
        <path d="M 42 32 Q 60 18 78 32" fill="none" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="60" cy="24" r="3.5" fill="#fef08a" />
        <path d="M 42 136 Q 60 150 78 136" fill="none" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="60" cy="144" r="3.5" fill="#fef08a" />
        {/* Magic Circle */}
        <circle cx="60" cy="84" r="36" fill="rgba(255,255,255,0.08)" stroke="#fef08a" strokeWidth="2.2" />
        <circle cx="60" cy="84" r="29" fill="none" stroke="#fbcfe8" strokeWidth="1.2" strokeDasharray="4 3" />
        {/* Dual rotating magic star */}
        <polygon
          points="60,48 67,74 93,84 67,94 60,120 53,94 27,84 53,74"
          fill="#fef08a"
          opacity="0.95"
        />
        <polygon
          points="60,58 76,94 44,94"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.4"
          opacity="0.7"
        />
        <polygon
          points="60,110 76,74 44,74"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.4"
          opacity="0.7"
        />
        <circle cx="60" cy="84" r="9.5" fill="#ec4899" stroke="#fef08a" strokeWidth="2.2" />
        <circle cx="60" cy="84" r="3.5" fill="#fef9c3" />
      </svg>
    );
  }

  // Classic royal luxury card back
  return (
    <svg viewBox="0 0 120 168" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cl-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="50%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>
        <linearGradient id="cl-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="116" height="164" rx="14" fill="#fffbeb" />
      <rect x="7" y="7" width="106" height="154" rx="10" fill="url(#cl-bg)" />
      <rect x="13" y="13" width="94" height="142" rx="7" fill="none" stroke="url(#cl-gold)" strokeWidth="2" />
      {/* Diamond filigree */}
      <polygon points="60,24 98,84 60,144 22,84" fill="#1e40af" stroke="#fbbf24" strokeWidth="2" />
      <polygon points="60,38 86,84 60,130 34,84" fill="#2563eb" opacity="0.55" stroke="#fde68a" strokeWidth="1" />
      {/* Royal Crown */}
      <path d="M 42 93 L 46 72 L 55 82 L 60 68 L 65 82 L 74 72 L 78 93 Z" fill="url(#cl-gold)" stroke="#78350f" strokeWidth="1" />
      <circle cx="46" cy="70" r="2.5" fill="#fef08a" />
      <circle cx="60" cy="66" r="3" fill="#fef08a" />
      <circle cx="74" cy="70" r="2.5" fill="#fef08a" />
      <rect x="42" y="95" width="36" height="5" rx="2.5" fill="#f59e0b" />
      {/* Corner fleurs */}
      <circle cx="24" cy="24" r="3" fill="#fde047" />
      <circle cx="96" cy="24" r="3" fill="#fde047" />
      <circle cx="24" cy="144" r="3" fill="#fde047" />
      <circle cx="96" cy="144" r="3" fill="#fde047" />
    </svg>
  );
};

interface CardCenterArtProps {
  theme: CardThemeId;
  suit?: Suit;
  rankLabel: string;
  isJoker?: boolean;
  jokerKind?: 'small' | 'big';
  compact?: boolean;
}

export const CardCenterArt: React.FC<CardCenterArtProps> = ({
  theme,
  suit,
  rankLabel,
  isJoker,
  jokerKind,
  compact = false,
}) => {
  const iconSize = compact ? 'w-9 h-9 sm:w-11 sm:h-11' : 'w-12 h-12 sm:w-14 sm:h-14';

  if (isJoker) {
    if (theme === 'pokemon') {
      return (
        <svg viewBox="0 0 84 84" className={iconSize} aria-hidden="true">
          <defs>
            <radialGradient id="mb-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="42" cy="42" r="40" fill="url(#mb-glow)" />
          <circle cx="42" cy="42" r="30" fill="#f8fafc" stroke="#1e1b4b" strokeWidth="3.5" />
          <path d="M 12 42 A 30 30 0 0 1 72 42 Z" fill={jokerKind === 'big' ? '#7c3aed' : '#ec4899'} />
          <circle cx="26" cy="28" r="6.5" fill="#f472b6" />
          <circle cx="58" cy="28" r="6.5" fill="#f472b6" />
          <text x="42" y="34" textAnchor="middle" fontSize="14" fontWeight="900" fill="#ffffff">M</text>
          <rect x="12" y="38" width="60" height="8" fill="#1e1b4b" />
          <circle cx="42" cy="42" r="9.5" fill="#fef08a" stroke="#1e1b4b" strokeWidth="3" />
        </svg>
      );
    }
    if (theme === 'sakura') {
      return (
        <svg viewBox="0 0 84 84" className={iconSize} aria-hidden="true">
          <circle cx="42" cy="42" r="34" fill="#fdf2f8" stroke="#f59e0b" strokeWidth="3" />
          <circle cx="42" cy="42" r="27" fill="none" stroke="#f9a8d4" strokeWidth="1.5" strokeDasharray="4 3" />
          <polygon
            points="42,10 49,33 74,42 49,51 42,74 35,51 10,42 35,33"
            fill={jokerKind === 'big' ? '#f59e0b' : '#ec4899'}
          />
          <circle cx="42" cy="42" r="9" fill="#fef08a" stroke="#ffffff" strokeWidth="2" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 84 84" className={iconSize} aria-hidden="true">
        <circle cx="42" cy="42" r="33" fill={jokerKind === 'big' ? '#fef3c7' : '#e0e7ff'} stroke="#f59e0b" strokeWidth="3" />
        <path d="M 20 55 L 26 26 L 42 40 L 58 26 L 64 55 Z" fill={jokerKind === 'big' ? '#e11d48' : '#4f46e5'} />
        <circle cx="26" cy="23" r="4.5" fill="#f59e0b" />
        <circle cx="42" cy="18" r="5.5" fill="#f59e0b" />
        <circle cx="58" cy="23" r="4.5" fill="#f59e0b" />
      </svg>
    );
  }

  if (!suit) return null;
  const suitMeta = CARD_THEMES[theme].suits[suit];
  const isFaceCard = ['A', 'J', 'Q', 'K'].includes(rankLabel);

  if (theme === 'pokemon') {
    return (
      <svg viewBox="0 0 88 88" className={iconSize} aria-hidden="true">
        <rect
          x="5"
          y="5"
          width="78"
          height="78"
          rx="20"
          fill={suitMeta.bgTint}
          stroke={suitMeta.borderTint}
          strokeWidth={isFaceCard ? '4' : '2.5'}
        />
        {/* Decorative background halo */}
        <circle cx="44" cy="44" r="28" fill="#ffffff" opacity="0.55" />
        {suit === 'spades' && (
          /* Cute Electric Mouse Monster */
          <g>
            <path d="M 27 33 L 16 11 L 37 25 Z" fill="#facc15" stroke="#92400e" strokeWidth="2" />
            <path d="M 16 11 L 23 15 L 20 20 Z" fill="#1e293b" />
            <path d="M 61 33 L 72 11 L 51 25 Z" fill="#facc15" stroke="#92400e" strokeWidth="2" />
            <path d="M 72 11 L 65 15 L 68 20 Z" fill="#1e293b" />
            <circle cx="44" cy="48" r="21" fill="#fde047" stroke="#b45309" strokeWidth="2.2" />
            <circle cx="35" cy="45" r="3.4" fill="#1e293b" />
            <circle cx="34" cy="44" r="1.2" fill="#ffffff" />
            <circle cx="53" cy="45" r="3.4" fill="#1e293b" />
            <circle cx="52" cy="44" r="1.2" fill="#ffffff" />
            <circle cx="29" cy="52" r="4.8" fill="#ef4444" opacity="0.9" />
            <circle cx="59" cy="52" r="4.8" fill="#ef4444" opacity="0.9" />
            <path d="M 39 53 Q 44 58 49 53" fill="none" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
        {suit === 'hearts' && (
          /* Cute Flame Dragon Monster */
          <g>
            <path d="M 44 13 C 59 24 66 37 61 55 C 57 69 31 69 27 55 C 22 37 29 24 44 13 Z" fill="#fb923c" stroke="#c2410c" strokeWidth="2.2" />
            <path d="M 44 27 C 52 35 55 45 51 57 C 48 64 40 64 37 57 C 33 45 36 35 44 27 Z" fill="#fef08a" />
            <circle cx="37" cy="46" r="3" fill="#1e293b" />
            <circle cx="36" cy="45" r="1.1" fill="#ffffff" />
            <circle cx="51" cy="46" r="3" fill="#1e293b" />
            <circle cx="50" cy="45" r="1.1" fill="#ffffff" />
            <path d="M 39 54 Q 44 58 49 54" fill="none" stroke="#9a3412" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
        {suit === 'clubs' && (
          /* Cute Leaf Sprout Monster */
          <g>
            <path d="M 44 30 C 29 14 14 25 28 40" fill="#34d399" stroke="#047857" strokeWidth="2.2" />
            <path d="M 44 30 C 59 14 74 25 60 40" fill="#10b981" stroke="#047857" strokeWidth="2.2" />
            <ellipse cx="44" cy="51" rx="21" ry="17" fill="#6ee7b7" stroke="#047857" strokeWidth="2.2" />
            <circle cx="36" cy="49" r="3.2" fill="#064e3b" />
            <circle cx="35" cy="48" r="1.1" fill="#ffffff" />
            <circle cx="52" cy="49" r="3.2" fill="#064e3b" />
            <circle cx="51" cy="48" r="1.1" fill="#ffffff" />
            <path d="M 39 57 Q 44 61 49 57" fill="none" stroke="#065f46" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
        {suit === 'diamonds' && (
          /* Cute Water Bubble Monster */
          <g>
            <path d="M 44 14 C 59 33 65 44 65 52 A 21 21 0 1 1 23 52 C 23 44 29 33 44 14 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.2" />
            <circle cx="36" cy="51" r="3.2" fill="#0c4a6e" />
            <circle cx="35" cy="50" r="1.1" fill="#ffffff" />
            <circle cx="52" cy="51" r="3.2" fill="#0c4a6e" />
            <circle cx="51" cy="50" r="1.1" fill="#ffffff" />
            <ellipse cx="31" cy="40" rx="3.2" ry="6" fill="#e0f2fe" opacity="0.85" transform="rotate(-20 31 40)" />
            <path d="M 39 59 Q 44 63 49 59" fill="none" stroke="#075985" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
        {isFaceCard && (
          <g>
            <polygon points="71,12 73,17 78,19 73,21 71,26 69,21 64,19 69,17" fill="#facc15" stroke="#b45309" strokeWidth="1" />
          </g>
        )}
      </svg>
    );
  }

  if (theme === 'sakura') {
    return (
      <svg viewBox="0 0 88 88" className={iconSize} aria-hidden="true">
        <circle
          cx="44"
          cy="44"
          r="36"
          fill={suitMeta.bgTint}
          stroke="#f59e0b"
          strokeWidth={isFaceCard ? '3' : '2'}
        />
        <circle
          cx="44"
          cy="44"
          r="30"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="1.2"
          strokeDasharray="4 3"
          opacity="0.7"
        />
        {suit === 'hearts' && (
          <g transform="translate(44, 44)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M 0 -4 C -11 -17 -10 -29 0 -25 C 10 -29 11 -17 0 -4 Z"
                fill="#f472b6"
                stroke="#be185d"
                strokeWidth="1.4"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="6.5" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.8" />
          </g>
        )}
        {suit === 'spades' && (
          <g>
            <polygon
              points="44,13 51,34 73,34 55,47 62,68 44,55 26,68 33,47 15,34 37,34"
              fill="#c084fc"
              stroke="#7e22ce"
              strokeWidth="2.2"
            />
            <circle cx="44" cy="43" r="8" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.5" />
          </g>
        )}
        {suit === 'clubs' && (
          <g>
            <path d="M 44 50 C 28 48 15 35 17 21 C 26 23 35 30 42 39 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.2" />
            <path d="M 44 50 C 60 48 73 35 71 21 C 62 23 53 30 46 39 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.2" />
            <circle cx="44" cy="51" r="9" fill="#f472b6" stroke="#f59e0b" strokeWidth="2.2" />
            <circle cx="44" cy="51" r="3.5" fill="#fef08a" />
          </g>
        )}
        {suit === 'diamonds' && (
          <g>
            <path
              d="M 55 19 A 25 25 0 1 0 55 69 A 19 19 0 1 1 55 19 Z"
              fill="#fbbf24"
              stroke="#b45309"
              strokeWidth="2.2"
            />
            <polygon points="58,34 61,41 68,44 61,47 58,54 55,47 48,44 55,41" fill="#f472b6" />
          </g>
        )}
      </svg>
    );
  }

  // Classic luxury court / suit emblem
  return (
    <div className="flex flex-col items-center justify-center">
      <div
        className={`rounded-full flex items-center justify-center ${
          isFaceCard
            ? 'w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-br from-amber-100 to-amber-200/70 border-2 border-amber-300 shadow-inner'
            : ''
        }`}
      >
        <span
          className={`${compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'} leading-none select-none ${suitMeta.colorClass}`}
          aria-hidden="true"
        >
          {suitMeta.symbol}
        </span>
      </div>
      {isFaceCard && !compact && (
        <span className="mt-0.5 px-1.5 py-0.2 text-[9px] font-black tracking-wider rounded-full bg-amber-100 text-amber-800 border border-amber-300">
          {rankLabel === 'A' ? 'ACE' : rankLabel === 'K' ? 'KING' : rankLabel === 'Q' ? 'QUEEN' : 'JACK'}
        </span>
      )}
    </div>
  );
};
