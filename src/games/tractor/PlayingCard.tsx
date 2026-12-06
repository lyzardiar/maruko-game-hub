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
  sweepDirection?: 'bottom' | 'top' | null;
  orderNumber?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md' | 'lg', string> = {
  xs: 'w-15 h-22 sm:w-18 sm:h-26 rounded-xl',
  sm: 'w-18 h-26 sm:w-20 sm:h-29 rounded-2xl',
  md: 'w-22 h-32 sm:w-25 sm:h-36 rounded-2xl',
  lg: 'w-26 h-38 sm:w-28 sm:h-40 rounded-2xl',
};

export const PlayingCard: React.FC<PlayingCardProps> = ({
  card,
  theme,
  faceDown = false,
  highlighted = false,
  isNewest = false,
  sweepDirection = null,
  orderNumber,
  size = 'md',
  className = '',
}) => {
  const themeCfg = CARD_THEMES[theme];
  const sizeClass = SIZE_CLASSES[size];
  const compact = size === 'xs' || size === 'sm';

  if (faceDown || !card) {
    return (
      <div className={`${sizeClass} relative shadow-xl overflow-hidden shrink-0 ${className}`}>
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
    ? 'border-amber-300 ring-4 ring-yellow-300/90'
    : isNewest
      ? 'border-amber-400 ring-2 ring-amber-200/80'
      : card.isJoker
        ? 'border-amber-400'
        : themeCfg.cardBorderClass;

  const animClass = sweepDirection === 'bottom'
    ? 'animate-sweep-to-bottom z-30'
    : sweepDirection === 'top'
      ? 'animate-sweep-to-top z-30'
      : highlighted
        ? 'animate-match-pulse z-20'
        : isNewest
          ? 'animate-card-slam z-10'
          : '';

  return (
    <div
      className={`${sizeClass} card-foil ${highlighted || card.isJoker ? 'card-foil-active' : ''} relative shrink-0 select-none border-2 ${outerBorder} ${themeCfg.cardSurfaceClass} shadow-[0_6px_14px_rgba(15,23,42,0.28)] overflow-hidden flex flex-col justify-between ${
        compact ? 'p-1 sm:p-1.5' : 'p-1.5 sm:p-2'
      } transition-transform ${animClass} ${className}`}
    >
      {/* Ornate inner frames per theme */}
      {theme === 'sakura' && (
        <div className="pointer-events-none absolute inset-[3px] rounded-[10px] border border-amber-300/85" />
      )}
      {theme === 'pokemon' && suitMeta && (
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${suitMeta.borderTint}, transparent 72%)`,
          }}
        />
      )}

      {/* Optional sequence pill on first card or newest card */}
      {orderNumber !== undefined && (
        <span
          className={`absolute top-1 right-1 z-20 px-1.5 py-0.2 rounded-full text-[9px] font-black leading-tight ${
            orderNumber === 1
              ? 'bg-rose-500 text-white shadow-xs'
              : isNewest
                ? 'bg-amber-400 text-slate-950 shadow-xs'
                : 'bg-slate-800/12 text-slate-600'
          }`}
        >
          {orderNumber === 1 ? '🚂1' : `#${orderNumber}`}
        </span>
      )}

      {/* Top-Left Rank & Suit — always crystal clear for kids */}
      <div className={`relative z-10 flex items-center gap-0.5 leading-none ${cornerColorClass}`}>
        <span
          className={
            card.isJoker
              ? compact
                ? 'text-[10px] font-black'
                : 'text-xs font-black'
              : compact
                ? 'text-sm sm:text-base font-black tracking-tight'
                : 'text-base sm:text-lg font-black tracking-tight'
          }
        >
          {card.rankLabel}
        </span>
        {suitMeta ? (
          <span className={compact ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-sm'}>
            {suitMeta.symbol}
          </span>
        ) : (
          <span className="text-[11px]">✨</span>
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
          compact={compact}
        />
      </div>

      {/* Bottom Ribbon / Rank */}
      <div className={`relative z-10 flex items-end justify-between leading-none ${cornerColorClass}`}>
        {theme === 'sakura' && suitMeta && !compact && (
          <span className="text-[8px] font-extrabold tracking-widest uppercase text-amber-700/80">
            {suitMeta.label}
          </span>
        )}
        {theme === 'pokemon' && suitMeta && !compact && (
          <span className="text-[8px] font-extrabold text-slate-500">{suitMeta.label}系</span>
        )}
        <span
          className={`ml-auto ${
            card.isJoker
              ? 'text-[9px] font-black'
              : compact
                ? 'text-[11px] sm:text-xs font-black opacity-85'
                : 'text-xs sm:text-sm font-black'
          }`}
        >
          {card.rankLabel}
        </span>
      </div>
    </div>
  );
};
