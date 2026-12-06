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
  invisible?: boolean;
  orderNumber?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md' | 'lg', string> = {
  xs: 'w-16 h-23 sm:w-18 sm:h-26 rounded-xl',
  sm: 'w-20 h-28 sm:w-22 sm:h-32 rounded-2xl',
  md: 'w-24 h-34 sm:w-26 sm:h-36 rounded-2xl',
  lg: 'w-28 h-40 rounded-2xl',
};

export const PlayingCard: React.FC<PlayingCardProps> = ({
  card,
  theme,
  faceDown = false,
  highlighted = false,
  isNewest = false,
  invisible = false,
  orderNumber,
  size = 'md',
  className = '',
}) => {
  const themeCfg = CARD_THEMES[theme];
  const sizeClass = SIZE_CLASSES[size];
  const compact = size === 'xs' || size === 'sm';

  if (faceDown || !card) {
    return (
      <div
        className={`${sizeClass} relative shadow-xl overflow-hidden shrink-0 ${
          invisible ? 'opacity-0' : ''
        } ${className}`}
      >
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
    ? 'border-amber-300 ring-4 ring-yellow-300/95'
    : isNewest
      ? 'border-amber-400 ring-2 ring-amber-200/85'
      : card.isJoker
        ? 'border-amber-400'
        : themeCfg.cardBorderClass;

  const animClass = highlighted
    ? 'animate-match-pulse z-20'
    : isNewest
      ? 'animate-card-slam z-10'
      : '';

  return (
    <div
      className={`${sizeClass} card-foil ${
        highlighted || card.isJoker ? 'card-foil-active' : ''
      } relative shrink-0 select-none border-2 ${outerBorder} ${
        themeCfg.cardSurfaceClass
      } shadow-[0_6px_14px_rgba(15,23,42,0.3)] overflow-hidden flex flex-col justify-between ${
        compact ? 'p-1.5' : 'px-2 py-1.5'
      } transition-transform ${animClass} ${invisible ? 'opacity-0 pointer-events-none' : ''} ${className}`}
    >
      {/* Ornate inner frames per theme */}
      {theme === 'sakura' && (
        <div className="pointer-events-none absolute inset-[3px] rounded-[11px] border border-amber-300/85" />
      )}
      {theme === 'pokemon' && suitMeta && (
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            background: `radial-gradient(circle at 50% 55%, ${suitMeta.borderTint}, transparent 72%)`,
          }}
        />
      )}

      {/* Crisp FreeCell Top Strip: Rank + Suit on left, order badge + mini suit on right */}
      <div className={`relative z-10 flex items-center justify-between gap-1 leading-none ${cornerColorClass}`}>
        <div className="flex items-center gap-0.5">
          <span
            className={
              card.isJoker
                ? compact
                  ? 'text-xs font-black'
                  : 'text-sm font-black'
                : compact
                  ? 'text-base sm:text-lg font-black tracking-tight'
                  : 'text-lg sm:text-xl font-black tracking-tight'
            }
          >
            {card.rankLabel}
          </span>
          {suitMeta ? (
            <span className={compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'}>
              {suitMeta.symbol}
            </span>
          ) : (
            <span className="text-xs">✨</span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {orderNumber !== undefined && (
            <span
              className={`px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none ${
                orderNumber === 1
                  ? 'bg-rose-500 text-white'
                  : isNewest
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-900/10 text-slate-600'
              }`}
            >
              {orderNumber === 1 ? '🚂1' : `#${orderNumber}`}
            </span>
          )}
        </div>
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
              ? 'text-[10px] font-black'
              : compact
                ? 'text-xs font-black opacity-85'
                : 'text-sm font-black'
          }`}
        >
          {card.rankLabel}
        </span>
      </div>
    </div>
  );
};
