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
  xs: 'w-[72px] h-[104px] rounded-xl',
  sm: 'w-[86px] h-[124px] sm:w-[96px] sm:h-[138px] rounded-2xl',
  md: 'w-[96px] h-[138px] sm:w-[110px] sm:h-[156px] rounded-2xl',
  lg: 'w-[114px] h-[162px] rounded-2xl',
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
    : suitMeta?.colorClass ?? 'text-slate-900';

  const outerBorder = highlighted
    ? 'border-yellow-300 ring-4 ring-amber-300/95'
    : isNewest
      ? 'border-amber-400 ring-2 ring-amber-200/90'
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
      } shadow-[0_-2px_8px_rgba(0,0,0,0.22),0_6px_14px_rgba(0,0,0,0.28)] overflow-hidden flex flex-col justify-between ${
        compact ? 'px-1.5 py-1' : 'px-2 py-1.5'
      } transition-transform ${animClass} ${invisible ? 'opacity-0 pointer-events-none' : ''} ${className}`}
    >
      {/* Solid opaque protective backing to guarantee zero bleed-through on FreeCell overlap */}
      <div className={`pointer-events-none absolute inset-0 ${themeCfg.cardSurfaceClass} z-0`} />

      {/* Ornate inner filigree frame */}
      {theme === 'sakura' && (
        <div className="pointer-events-none absolute inset-[3px] rounded-[11px] border border-amber-300/80 z-[1]" />
      )}
      {theme === 'pokemon' && suitMeta && (
        <div
          className="pointer-events-none absolute inset-0 opacity-18 z-[1]"
          style={{
            background: `radial-gradient(circle at 50% 56%, ${suitMeta.borderTint}, transparent 70%)`,
          }}
        />
      )}

      {/* Crisp FreeCell Top Strip: high-contrast Rank + Suit on left, sequence badge on right */}
      <div className={`relative z-10 flex items-center justify-between gap-1 leading-none pt-0.5 ${cornerColorClass}`}>
        <div className="flex items-center gap-0.5">
          <span
            className={
              card.isJoker
                ? compact
                  ? 'text-[11px] font-black'
                  : 'text-xs font-black'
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

        {orderNumber !== undefined && (
          <span
            className={`px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none ${
              orderNumber === 1
                ? 'bg-rose-500 text-white shadow-xs'
                : isNewest
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'bg-slate-900/10 text-slate-600'
            }`}
          >
            {orderNumber === 1 ? '🚂1' : `#${orderNumber}`}
          </span>
        )}
      </div>

      {/* Subtle thin divider under top strip so overlapped FreeCell stacks look ultra clean */}
      <div className="relative z-10 h-px w-full bg-slate-900/6 mt-0.5" />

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
      <div className={`relative z-10 flex items-end justify-between leading-none pb-0.5 ${cornerColorClass}`}>
        {theme === 'sakura' && suitMeta && (
          <span className="text-[8px] font-extrabold tracking-widest uppercase text-amber-700/80">
            {suitMeta.label}
          </span>
        )}
        {theme === 'pokemon' && suitMeta && (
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
