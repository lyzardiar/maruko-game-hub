import React, { useEffect, useState } from 'react';
import type { CardThemeId } from '../../core/types';
import type { PendingCollect, PlayingCardData } from './engine';
import { PlayingCard } from './PlayingCard';

interface SolitaireTrackProps {
  track: PlayingCardData[];
  theme: CardThemeId;
  pendingCollect: PendingCollect | null;
  collectStage: 'idle' | 'highlight' | 'sweeping';
  sweepTarget: 'bottom' | 'top' | null;
  impactKey: number;
}

function useCardsPerRow(): number {
  const getCount = () => {
    if (typeof window === 'undefined') return 8;
    if (window.innerWidth < 480) return 5;
    if (window.innerWidth < 680) return 6;
    if (window.innerWidth < 960) return 8;
    return 9;
  };

  const [count, setCount] = useState<number>(getCount);

  useEffect(() => {
    const onResize = () => setCount(getCount());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return count;
}

export const SolitaireTrack: React.FC<SolitaireTrackProps> = ({
  track,
  theme,
  pendingCollect,
  collectStage,
  sweepTarget,
  impactKey,
}) => {
  const basePerRow = useCardsPerRow();
  const perRow = track.length > basePerRow * 2 ? basePerRow + 1 : basePerRow;
  const cardSize: 'xs' | 'sm' = track.length > basePerRow * 2 ? 'xs' : 'sm';

  if (track.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-8 text-white/85 gap-2.5 text-center">
        <div className="w-16 h-16 rounded-3xl bg-white/15 border-2 border-dashed border-white/40 flex items-center justify-center text-4xl animate-float-slow">
          🚂
        </div>
        <p className="text-sm sm:text-base font-black tracking-wide">
          蛇形接龙轨道已铺好！打出第一张牌开启小火车吧
        </p>
        <p className="text-xs text-white/75">
          所有前牌都会按顺序展开在桌面上，不用翻页，一眼看清有没有相同数字！
        </p>
      </div>
    );
  }

  // Split track into serpentine rows
  const rows: Array<{
    rowIndex: number;
    reversed: boolean;
    items: Array<{ card: PlayingCardData; globalIndex: number; colStart: number }>;
  }> = [];

  for (let start = 0; start < track.length; start += perRow) {
    const rowIndex = Math.floor(start / perRow);
    const reversed = rowIndex % 2 === 1;
    const slice = track.slice(start, start + perRow).map((card, offset) => ({
      card,
      globalIndex: start + offset,
      // Even rows: 1 -> perRow (L to R); Odd rows: perRow -> 1 (R to L)
      colStart: reversed ? perRow - offset : offset + 1,
    }));
    rows.push({ rowIndex, reversed, items: slice });
  }

  const newestIndex = track.length - 1;

  return (
    <div className="relative flex flex-col gap-3.5 sm:gap-4 py-2 px-1">
      {rows.map((row) => {
        const hasNextRow = row.rowIndex < rows.length - 1;

        return (
          <div key={row.rowIndex} className="relative">
            {/* Subtle glowing rail track behind the row */}
            <div
              className="pointer-events-none absolute left-3 right-3 top-1/2 -translate-y-1/2 h-2.5 rounded-full bg-white/12 border border-amber-200/25"
              aria-hidden="true"
            />

            <div
              className="relative z-10 grid gap-x-1.5 sm:gap-x-2.5 items-center justify-items-center"
              style={{ gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))` }}
            >
              {row.items.map(({ card, globalIndex, colStart }, localIdx) => {
                const isNewest = globalIndex === newestIndex;
                const isInCollectRange =
                  pendingCollect !== null && globalIndex >= pendingCollect.matchStartIndex;
                const isMatchHead =
                  pendingCollect !== null && globalIndex === pendingCollect.matchStartIndex;
                const isMatchTail = pendingCollect !== null && globalIndex === newestIndex;

                const highlighted = isInCollectRange && collectStage === 'highlight';
                const sweepDirection =
                  isInCollectRange && collectStage === 'sweeping' ? sweepTarget : null;

                const hasNextInSameRow = localIdx < row.items.length - 1;
                const isRowTurnEnd = hasNextRow && localIdx === row.items.length - 1;

                return (
                  <div
                    key={card.id}
                    style={{ gridColumnStart: colStart, gridRowStart: 1 }}
                    className="relative flex items-center justify-center"
                  >
                    {/* Landing shockwave ring on newest card */}
                    {isNewest && collectStage === 'idle' && (
                      <span
                        key={`ring-${impactKey}`}
                        className="animate-impact-ring pointer-events-none absolute inset-0 rounded-2xl border-4 border-amber-300 z-0"
                      />
                    )}

                    {/* Match start / end badges */}
                    {highlighted && (isMatchHead || isMatchTail) && (
                      <span className="animate-stamp-pop absolute -top-4 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 text-slate-950 text-[10px] font-black shadow-md border border-white">
                        {pendingCollect.reason === 'joker' && isMatchTail
                          ? '✨王牌'
                          : isMatchHead
                            ? '⭐起点'
                            : '🎯命中！'}
                      </span>
                    )}

                    <PlayingCard
                      card={card}
                      theme={theme}
                      size={cardSize}
                      orderNumber={globalIndex + 1}
                      highlighted={highlighted}
                      isNewest={isNewest && collectStage === 'idle'}
                      sweepDirection={sweepDirection}
                    />

                    {/* Horizontal direction arrow to next card */}
                    {hasNextInSameRow && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${
                          row.reversed ? '-left-2.5 sm:-left-3' : '-right-2.5 sm:-right-3'
                        } z-20 text-xs sm:text-sm font-black drop-shadow-xs ${
                          isInCollectRange && collectStage !== 'idle'
                            ? 'text-yellow-300 scale-125'
                            : 'text-white/75'
                        }`}
                      >
                        {row.reversed ? '◀' : '▶'}
                      </span>
                    )}

                    {/* Downward snake turn arrow directly below the row-end card */}
                    {isRowTurnEnd && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -bottom-4 left-1/2 -translate-x-1/2 z-20 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-black shadow-sm ${
                          isInCollectRange && collectStage !== 'idle'
                            ? 'bg-yellow-300 text-slate-950 scale-115'
                            : 'bg-amber-300/90 text-slate-950'
                        }`}
                      >
                        ▼
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
