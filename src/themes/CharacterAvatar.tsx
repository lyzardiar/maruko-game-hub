import React from 'react';

interface CharacterAvatarProps {
  id: string;
  name: string;
  className?: string;
}

/**
 * Custom cute storybook SVG portraits for players and AI buddies
 * (replaces generic OS emojis for a cohesive, published-game aesthetic).
 */
export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  id,
  name,
  className = 'w-10 h-10',
}) => {
  // Human Player 1: Maruko (cute bob-hair girl with sakura clip)
  if (id === 'p1') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label={name}>
        <defs>
          <linearGradient id="av-p1-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff9ec7" />
            <stop offset="100%" stopColor="#ff6b9e" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="url(#av-p1-bg)" stroke="#fef08a" strokeWidth="3" />
        {/* Bob hair */}
        <path d="M 14 34 C 14 16 50 16 50 34 L 51 48 C 46 50 18 50 13 48 Z" fill="#3b2426" />
        {/* Face */}
        <circle cx="32" cy="36" r="14.5" fill="#ffe4d6" />
        {/* Bangs */}
        <path d="M 17 31 L 21 24 L 26 30 L 32 23 L 38 30 L 43 24 L 47 31 C 46 19 18 19 17 31 Z" fill="#3b2426" />
        {/* Eyes */}
        <circle cx="26.5" cy="36" r="2.3" fill="#2d1a1e" />
        <circle cx="25.8" cy="35.2" r="0.8" fill="#ffffff" />
        <circle cx="37.5" cy="36" r="2.3" fill="#2d1a1e" />
        <circle cx="36.8" cy="35.2" r="0.8" fill="#ffffff" />
        {/* Rosy cheeks */}
        <ellipse cx="22" cy="40" rx="3" ry="1.8" fill="#fb7185" opacity="0.65" />
        <ellipse cx="42" cy="40" rx="3" ry="1.8" fill="#fb7185" opacity="0.65" />
        {/* Happy smile */}
        <path d="M 28.5 41.5 Q 32 45.5 35.5 41.5" fill="none" stroke="#9f1239" strokeWidth="1.8" strokeLinecap="round" />
        {/* Cute sakura hair clip */}
        <circle cx="44" cy="24" r="4.2" fill="#f472b6" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="44" cy="24" r="1.5" fill="#fef08a" />
      </svg>
    );
  }

  // Human Player 2 (Parent in local 2P)
  if (id === 'p2') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label={name}>
        <circle cx="32" cy="32" r="30" fill="#38bdf8" stroke="#fef08a" strokeWidth="3" />
        <circle cx="32" cy="35" r="15" fill="#ffe4d6" />
        <path d="M 16 32 C 16 15 48 15 48 32 C 42 25 22 25 16 32 Z" fill="#334155" />
        <circle cx="26.5" cy="35" r="2.2" fill="#1e293b" />
        <circle cx="37.5" cy="35" r="2.2" fill="#1e293b" />
        <path d="M 27 41.5 Q 32 46 37 41.5" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" />
        <polygon points="32,10 34,15 39,16 35,19 36,24 32,21 28,24 29,19 25,16 30,15" fill="#fde047" />
      </svg>
    );
  }

  // Sakura theme AI characters
  if (name.includes('小可')) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label={name}>
        <circle cx="32" cy="32" r="30" fill="#fef08a" stroke="#f59e0b" strokeWidth="3" />
        {/* Cute wings */}
        <path d="M 12 36 C 5 28 8 18 18 26 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
        <path d="M 52 36 C 59 28 56 18 46 26 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
        {/* Ears */}
        <circle cx="20" cy="21" r="7" fill="#fbbf24" stroke="#b45309" strokeWidth="1.6" />
        <circle cx="44" cy="21" r="7" fill="#fbbf24" stroke="#b45309" strokeWidth="1.6" />
        <circle cx="20" cy="21" r="3.5" fill="#fde68a" />
        <circle cx="44" cy="21" r="3.5" fill="#fde68a" />
        {/* Head */}
        <circle cx="32" cy="36" r="15" fill="#fcd34d" stroke="#b45309" strokeWidth="1.6" />
        <circle cx="26" cy="34" r="2.4" fill="#1e293b" />
        <circle cx="38" cy="34" r="2.4" fill="#1e293b" />
        <circle cx="25.2" cy="33.2" r="0.9" fill="#ffffff" />
        <circle cx="37.2" cy="33.2" r="0.9" fill="#ffffff" />
        <ellipse cx="22" cy="39" rx="2.8" ry="1.6" fill="#f472b6" opacity="0.7" />
        <ellipse cx="42" cy="39" rx="2.8" ry="1.6" fill="#f472b6" opacity="0.7" />
        <path d="M 29 40 Q 32 43.5 35 40" fill="none" stroke="#92400e" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (name.includes('知世')) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label={name}>
        <circle cx="32" cy="32" r="30" fill="#e9d5ff" stroke="#c084fc" strokeWidth="3" />
        <path d="M 14 38 C 14 14 50 14 50 38 L 52 52 L 12 52 Z" fill="#312e81" />
        <circle cx="32" cy="36" r="13.5" fill="#ffe4d6" />
        <path d="M 18 31 C 21 20 43 20 46 31 C 39 26 25 26 18 31 Z" fill="#312e81" />
        {/* Pink ribbon */}
        <path d="M 23 18 L 32 23 L 23 27 Z" fill="#f472b6" />
        <path d="M 41 18 L 32 23 L 41 27 Z" fill="#f472b6" />
        <circle cx="32" cy="22.5" r="2.5" fill="#fbcfe8" />
        <circle cx="27" cy="36" r="2.1" fill="#312e81" />
        <circle cx="37" cy="36" r="2.1" fill="#312e81" />
        <path d="M 29 42 Q 32 44.5 35 42" fill="none" stroke="#be185d" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (name.includes('小狼')) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label={name}>
        <circle cx="32" cy="32" r="30" fill="#a7f3d0" stroke="#10b981" strokeWidth="3" />
        <path d="M 17 34 C 17 18 47 18 47 34 Z" fill="#451a03" />
        <circle cx="32" cy="37" r="13.5" fill="#ffe4d6" />
        {/* Ceremonial hat */}
        <rect x="20" y="15" width="24" height="10" rx="4" fill="#059669" stroke="#fef08a" strokeWidth="1.6" />
        <circle cx="32" cy="20" r="2.8" fill="#fde047" />
        <circle cx="27" cy="37" r="2.1" fill="#78350f" />
        <circle cx="37" cy="37" r="2.1" fill="#78350f" />
        <path d="M 29 43 Q 32 45 35 43" fill="none" stroke="#92400e" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  // Pokemon theme AI characters
  if (name.includes('皮卡')) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label={name}>
        <circle cx="32" cy="32" r="30" fill="#fef08a" stroke="#f59e0b" strokeWidth="3" />
        <path d="M 21 26 L 13 10 L 29 21 Z" fill="#facc15" stroke="#92400e" strokeWidth="1.5" />
        <path d="M 13 10 L 18 13 L 16 17 Z" fill="#1e293b" />
        <path d="M 43 26 L 51 10 L 35 21 Z" fill="#facc15" stroke="#92400e" strokeWidth="1.5" />
        <path d="M 51 10 L 46 13 L 48 17 Z" fill="#1e293b" />
        <circle cx="32" cy="37" r="15.5" fill="#fde047" stroke="#b45309" strokeWidth="1.6" />
        <circle cx="26" cy="35" r="2.5" fill="#1e293b" />
        <circle cx="38" cy="35" r="2.5" fill="#1e293b" />
        <circle cx="21" cy="40" r="3.4" fill="#ef4444" />
        <circle cx="43" cy="40" r="3.4" fill="#ef4444" />
        <path d="M 29 41 Q 32 44.5 35 41" fill="none" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (name.includes('火龙')) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label={name}>
        <circle cx="32" cy="32" r="30" fill="#ffedd5" stroke="#f97316" strokeWidth="3" />
        <circle cx="32" cy="36" r="15.5" fill="#fb923c" stroke="#c2410c" strokeWidth="1.8" />
        <ellipse cx="32" cy="44" rx="10" ry="6" fill="#fef08a" />
        <circle cx="26" cy="33" r="2.5" fill="#0f766e" />
        <circle cx="38" cy="33" r="2.5" fill="#0f766e" />
        <path d="M 28 40 Q 32 44 36 40" fill="none" stroke="#9a3412" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M 46 16 C 51 20 51 26 46 28 C 42 25 43 20 46 16 Z" fill="#ef4444" />
      </svg>
    );
  }

  if (name.includes('杰尼')) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label={name}>
        <circle cx="32" cy="32" r="30" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
        <circle cx="32" cy="36" r="15.5" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.8" />
        <circle cx="26" cy="34" r="2.5" fill="#1e293b" />
        <circle cx="38" cy="34" r="2.5" fill="#1e293b" />
        <circle cx="25.2" cy="33.2" r="0.9" fill="#ffffff" />
        <circle cx="37.2" cy="33.2" r="0.9" fill="#ffffff" />
        <path d="M 27 41 Q 32 45 37 41" fill="none" stroke="#0c4a6e" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  // Classic theme adorable storybook animals (Bear / Bunny / Fox)
  if (name.includes('兔')) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label={name}>
        <circle cx="32" cy="32" r="30" fill="#fce7f3" stroke="#ec4899" strokeWidth="3" />
        <ellipse cx="24" cy="18" rx="4.5" ry="11" fill="#ffffff" stroke="#f472b6" strokeWidth="1.6" />
        <ellipse cx="40" cy="18" rx="4.5" ry="11" fill="#ffffff" stroke="#f472b6" strokeWidth="1.6" />
        <circle cx="32" cy="38" r="14.5" fill="#ffffff" stroke="#f472b6" strokeWidth="1.6" />
        <circle cx="27" cy="36" r="2.2" fill="#1e293b" />
        <circle cx="37" cy="36" r="2.2" fill="#1e293b" />
        <polygon points="32,39 30,41 34,41" fill="#fb7185" />
      </svg>
    );
  }

  if (name.includes('狐')) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-label={name}>
        <circle cx="32" cy="32" r="30" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3" />
        <polygon points="18,29 18,13 30,22" fill="#f97316" />
        <polygon points="46,29 46,13 34,22" fill="#f97316" />
        <ellipse cx="32" cy="37" rx="15" ry="13" fill="#fb923c" />
        <path d="M 19 39 Q 32 49 45 39 Q 32 52 19 39 Z" fill="#ffffff" />
        <circle cx="26.5" cy="35" r="2.2" fill="#1e293b" />
        <circle cx="37.5" cy="35" r="2.2" fill="#1e293b" />
        <circle cx="32" cy="40" r="2.2" fill="#1e293b" />
      </svg>
    );
  }

  // Default cute Bear Captain
  return (
    <svg viewBox="0 0 64 64" className={className} aria-label={name}>
      <circle cx="32" cy="32" r="30" fill="#fde68a" stroke="#d97706" strokeWidth="3" />
      <circle cx="20" cy="22" r="6.5" fill="#b45309" />
      <circle cx="44" cy="22" r="6.5" fill="#b45309" />
      <circle cx="32" cy="36" r="15" fill="#d97706" />
      <ellipse cx="32" cy="41" rx="7" ry="5.5" fill="#fef3c7" />
      <circle cx="26.5" cy="33" r="2.3" fill="#1e293b" />
      <circle cx="37.5" cy="33" r="2.3" fill="#1e293b" />
      <circle cx="32" cy="39" r="2.2" fill="#451a03" />
    </svg>
  );
};
