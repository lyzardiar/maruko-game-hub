import React, { useEffect, useState } from 'react';
import type { CardThemeId } from '../../core/types';
import type { PendingCollect, PlayingCardData } from './engine';
import { PlayingCard } from './PlayingCard';

interface SolitaireTrackProps {
  track: PlayingCardData[];
  theme: CardThemeId;
  pendingCollect: PendingCollect | null;
  collectStage: 'idle' | 'highlight' | 'flying';
  impactKey: number;
  registerCardEl: (cardId: string, el: HTMLDivElement | null) => void;
  nextSlotRef: React.RefObject<HTMLDivElement | null>;
}

function useCardsPerColumn(): number {
  const getCount = () => {
    if (typeof window === 'undefined') return 9;
    if (window.innerHeight < 700 || window.innerWidth < 520) return 7;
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

/**
 * FreeCell-style vertical overlapping cascade columns ("空当接龙"竖排叠加).
 * Each earlier card exposes its crisp top strip (rank + suit + order badge),
 * and when a column reaches max height, a new vertical cascade column starts right beside it!
 */
export const SolitaireTrack: React.FC<SolitaireTrackProps> = ({
  track,
  theme,
  pendingCollect,
  collectStage,
  impactKey,
  registerCardEl,
  nextSlotRef,
}) => {
  const maxPerColumn = useCardsPerColumn();
  const useCompact = track.length > maxPerColumn * 3;
  const cardSize: 'sm' | 'md' = useCompact ? 'sm' : 'md';
  // Exposed vertical top strip height per overlapped card (px)
  // md card height is ~136px-144px; overlapping by -104px leaves ~36px crisp header visible!
  const overlapClass = useCompact ? '-mt-[84px] sm:-mt-[96px]' : '-mt-[98px] sm:-mt-[106px]';

  if (track.length === 0) {
    return (
      <div
        ref={nextSlotRef}
        className="flex-1 flex flex-col items-center justify-center py-10 text-white/90 gap-3 text-center"
      >
        <div className="w-24 h-34 rounded-2xl bg-white/10 border-2 border-dashed border-amber-200/60 flex flex-col items-center justify-center gap-1 animate-float-slow">
          <span className="text-3xl">🚂</span>
          <span className="text-[11px] font-black text-amber-100">第 1 张牌位</span>
        </div>
        <p className="text-sm sm:text-base font-black tracking-wide">
          空当接龙竖排轨道已就绪！点击出牌开始第一列
        </p>
        <p className="text-xs text-white/75">
          每张牌都会竖向叠加展开，露出顶部点数与花色，所有前牌一眼看清！
        </p>
      </div>
    );
  }

  // Split cards into FreeCell vertical cascade columns
  const columns: Array<{
    colIndex: number;
    items: Array<{ card: PlayingCardData; globalIndex: number }>;
  }> = [];

  for (let start = 0; start < track.length; start += maxPerColumn) {
    const colIndex = Math.floor(start / maxPerColumn);
    const slice = track.slice(start, start + maxPerColumn).map((card, offset) => ({
      card,
      globalIndex: start + offset,
    }));
    columns.push({ colIndex, items: slice });
  }

  const newestIndex = track.length - 1;

  return (
    <div className="flex items-start justify-center flex-wrap gap-3 sm:gap-5 py-2 px-1">
      {columns.map((col, idx) => {
        const isLastCol = idx === columns.length - 1;
        const hasNextCol = idx < columns.length - 1;

        return (
          <React.Fragment key={col.colIndex}>
            <div className="flex flex-col items-center">
              {/* Column Header Pill */}
              <div className="mb-1.5 px-2.5 py-0.5 rounded-full bg-black/25 border border-white/15 text-[10px] font-black text-amber-100">
                第 {col.colIndex + 1} 列（#{col.items[0].globalIndex + 1}~#
                {col.items[col.items.length - 1].globalIndex + 1}）
              </div>

              {/* FreeCell Vertical Overlapping Stack */}
              <div className="relative flex flex-col items-center">
                {col.items.map(({ card, globalIndex }, rowIdx) => {
                  const isNewest = globalIndex === newestIndex;
                  const isInCollectRange =
                    pendingCollect !== null && globalIndex >= pendingCollect.matchStartIndex;
                  const isMatchHead =
                    pendingCollect !== null && globalIndex === pendingCollect.matchStartIndex;
                  const isMatchTail = pendingCollect !== null && globalIndex === newestIndex;

                  const highlighted = isInCollectRange && collectStage === 'highlight';
                  // Hide source card once its real flying clone has launched toward the winner!
                  const isFlyingOut = isInCollectRange && collectStage === 'flying';

                  return (
                    <div
                      key={card.id}
                      ref={(el) => {
                        registerCardEl(card.id, el);
                        if (isNewest && isLastCol) {
                          (nextSlotRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
                        }
                      }}
                      style={{ zIndex: rowIdx + 1 + (highlighted ? 20 : 0) }}
                      className={`relative ${rowIdx === 0 ? '' : overlapClass} ${
                        highlighted ? 'translate-x-1.5 transition-transform duration-300' : 'transition-transform duration-200'
                      }`}
                    >
                      {/* Landing shockwave ring on newest card */}
                      {isNewest && collectStage === 'idle' && (
                        <span
                          key={`ring-${impactKey}`}
                          className="animate-impact-ring pointer-events-none absolute inset-0 rounded-2xl border-4 border-amber-300 z-0"
                        />
                      )}

                      {/* Match head / tail badges */}
                      {highlighted && isMatchHead && (
                        <span className="animate-stamp-pop absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 text-slate-950 text-[10px] font-black shadow-md border border-white">
                          ⭐匹配起点
                        </span>
                      )}
                      {highlighted && isMatchTail && (
                        <span className="animate-stamp-pop absolute -bottom-3 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-amber-400 text-white text-[10px] font-black shadow-md border border-white">
                          {pendingCollect.reason === 'joker' ? '✨王牌通吃' : '🎯命中收牌！'}
                        </span>
                      )}

                      <PlayingCard
                        card={card}
                        theme={theme}
                        size={cardSize}
                        orderNumber={globalIndex + 1}
                        highlighted={highlighted}
                        isNewest={isNewest && collectStage === 'idle'}
                        invisible={isFlyingOut}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Connector badge between adjacent FreeCell columns */}
            {hasNextCol && (
              <div
                className="self-center flex flex-col items-center gap-1 text-amber-200/80 select-none"
                aria-hidden="true"
              >
                <span className="w-7 h-7 rounded-full bg-black/25 border border-amber-200/40 flex items-center justify-center text-sm font-black">
                  ➜
                </span>
                <span className="text-[10px] font-bold">接下柱</span>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
