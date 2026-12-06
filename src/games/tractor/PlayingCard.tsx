import React from 'react';
import type { CardThemeId } from '../../core/types';
import { CARD_THEMES } from '../../themes/cardThemes';
import { CardBackSvg, CardCenterArt } from '../../themes/ThemeSvgArt';
import type { PlayingCardData } from './engine';

interface PlayingCardProps {
  card?: PlayingCardData;
  theme: CardThemeId;
  faceDown?: boolean;
  highlighted?: boolean;
  isNewest?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-16 h-23 rounded-xl',
  md: 'w-22 h-32 sm:w-25 sm:h-36 rounded-2xl',
  lg: 'w-26 h-38 sm:w-28 sm:h-40 rounded-2xl',
};

export const PlayingCard: React.FC<PlayingCardProps> = ({
  card,
  theme,
  faceDown = false,
  highlighted = false,
  isNewest = false,
  size = 'md',
  className = '',
}) => {
  const themeCfg = CARD_THEMES[theme];
  const sizeClass = SIZE_CLASSES[size];

  if (faceDown || !card) {
    return (
      <div className={`${sizeClass} relative shadow-lg overflow-hidden shrink-0 ${className}`}>
        <CardBackSvg theme={theme} />
      </div>
    );
  }

  const suitMeta = card.suit ? themeCfg.suits[card.suit] : null;
  const cornerColorClass = card.isJoker
    ? card.jokerKind === 'big'
      ? 'text-rose-600'
      : 'text-purple-600'
    : suitMeta?.colorClass ?? 'text-slate-800';

  const outerBorder = highlighted
    ? 'border-amber-400 ring-4 ring-amber-300/80'
    : card.isJoker
      ? 'border-amber-400'
      : themeCfg.cardBorderClass;

  return (
    <div
      className={`${sizeClass} relative shrink-0 select-none border-2 ${outerBorder} ${themeCfg.cardSurfaceClass} shadow-lg flex flex-col justify-between p-1.5 sm:p-2 transition-transform ${
        isNewest ? 'animate-card-enter' : ''
      } ${highlighted ? 'animate-match-pulse z-20' : ''} ${className}`}
    >
      {/* Sakura theme ornate inner gold frame */}
      {theme === 'sakura' && (
        <div className="pointer-events-none absolute inset-1 rounded-xl border border-amber-300/75" />
      )}

      {/* Top-Left Rank & Suit */}
      <div className={`relative z-10 flex flex-col items-start leading-none ${cornerColorClass}`}>
        <span className={card.isJoker ? 'text-xs font-black' : 'text-base sm:text-lg font-black'}>
          {card.rankLabel}
        </span>
        {suitMeta ? (
          <span className="text-xs sm:text-sm leading-tight">{suitMeta.symbol}</span>
        ) : (
          <span className="text-xs">✨</span>
        )}
      </div>

      {/* Center Art */}
      <div className="relative z-10 flex items-center justify-center my-auto">
        <CardCenterArt
          theme={theme}
          suit={card.suit}
          rankLabel={card.rankLabel}
          isJoker={card.isJoker}
          jokerKind={card.jokerKind}
        />
      </div>

      {/* Bottom-Right Mirrored Rank or Theme Label */}
      <div className={`relative z-10 flex items-end justify-between leading-none ${cornerColorClass}`}>
        {theme === 'sakura' && suitMeta && (
          <span className="text-[9px] font-bold tracking-wider uppercase text-amber-700/80">
            {suitMeta.label}
          </span>
        )}
        {theme === 'pokemon' && suitMeta && (
          <span className="text-[9px] font-bold text-slate-500">
            {suitMeta.label}系
          </span>
        )}
        <span
          className={`ml-auto ${card.isJoker ? 'text-[10px] font-black' : 'text-sm sm:text-base font-black'}`}
        >
          {card.rankLabel}
        </span>
      </div>
    </div>
  );
};
