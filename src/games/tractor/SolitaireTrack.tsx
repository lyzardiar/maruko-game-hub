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

function useBoardLayout(trackLength: number): {
  maxPerColumn: number;
  cardSize: 'xs' | 'sm' | 'md';
  overlapClass: string;
} {
  const compute = () => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const h = typeof window !== 'undefined' ? window.innerHeight : 800;

    // Mobile portrait (< 640px): right board is ~55% screen width (~210px)
    if (w < 640) {
      const maxPerCol = h < 700 ? 10 : 12;
      if (trackLength > maxPerCol) {
        // 2 compact columns side-by-side inside ~210px right board (72px * 2 + gap = 156px!)
        return {
          maxPerColumn: maxPerCol,
          cardSize: 'xs' as const,
          overlapClass: '-mt-[76px]', // exposes 28px crisp top strip on 104px card
        };
      }
      return {
        maxPerColumn: maxPerCol,
        cardSize: 'sm' as const,
        overlapClass: '-mt-[94px]', // exposes 30px crisp top strip on 124px card
      };
    }

    // Tablet / Desktop (>= 640px): generous right board
    const maxPerCol = h < 760 ? 10 : 12;
    if (trackLength > maxPerCol * 3) {
      return {
        maxPerColumn: maxPerCol,
        cardSize: 'sm' as const,
        overlapClass: '-mt-[104px]', // exposes 34px on 138px sm card
      };
    }
    return {
      maxPerColumn: maxPerCol,
      cardSize: 'md' as const,
      overlapClass: '-mt-[120px]', // exposes 36px on 156px md card
    };
  };

  const [layout, setLayout] = useState(compute);

  useEffect(() => {
    setLayout(compute());
    const onResize = () => setLayout(compute());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackLength]);

  return layout;
}

/**
 * FreeCell-style vertical overlapping cascade columns ("空当接龙"竖排叠加)
 * tailored for the dedicated Right Card Board with zero top-card clipping.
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
  const { maxPerColumn, cardSize, overlapClass } = useBoardLayout(track.length);

  if (track.length === 0) {
    return (
      <div
        ref={nextSlotRef}
        className="w-full h-full flex flex-col items-center justify-center py-8 px-3 text-center gap-3"
      >
        <div className="w-24 h-34 sm:w-28 sm:h-40 rounded-2xl bg-white/8 border-2 border-dashed border-amber-200/50 flex flex-col items-center justify-center gap-1.5 shadow-inner animate-float-slow">
          <span className="text-3xl">🃏</span>
          <span className="text-[11px] font-black text-amber-100/90">空当接龙起点</span>
        </div>
        <div className="space-y-1 max-w-[200px] sm:max-w-xs">
          <p className="text-xs sm:text-sm font-black text-amber-100">
            点击左下角「出牌」发第一张！
          </p>
          <p className="text-[11px] text-white/65 leading-relaxed">
            纸牌将在此竖向叠加展开，每张牌露出顶部点数，方便一眼发现相同数字
          </p>
        </div>
      </div>
    );
  }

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
    <div className="w-full flex items-start justify-center flex-wrap gap-2.5 sm:gap-5 pt-2 pb-6 px-1">
      {columns.map((col, idx) => {
        const isLastCol = idx === columns.length - 1;

        return (
          <div key={col.colIndex} className="flex flex-col items-center">
            {columns.length > 1 && (
              <div className="mb-1.5 px-2 py-0.5 rounded-full bg-black/30 border border-white/15 text-[10px] font-black text-amber-100/90">
                第{col.colIndex + 1}列
              </div>
            )}

            <div className="relative flex flex-col items-center">
              {col.items.map(({ card, globalIndex }, rowIdx) => {
                const isNewest = globalIndex === newestIndex;
                const isInCollectRange =
                  pendingCollect !== null && globalIndex >= pendingCollect.matchStartIndex;
                const isMatchHead =
                  pendingCollect !== null && globalIndex === pendingCollect.matchStartIndex;
                const isMatchTail = pendingCollect !== null && globalIndex === newestIndex;

                const highlighted = isInCollectRange && collectStage === 'highlight';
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
                    style={{ zIndex: rowIdx + 1 + (highlighted ? 25 : 0) }}
                    className={`relative ${rowIdx === 0 ? '' : overlapClass} ${
                      highlighted ? 'scale-[1.03] transition-transform duration-300' : 'transition-transform duration-200'
                    }`}
                  >
                    {/* Landing shockwave ring on newest card */}
                    {isNewest && collectStage === 'idle' && (
                      <span
                        key={`ring-${impactKey}`}
                        className="animate-impact-ring pointer-events-none absolute inset-0 rounded-2xl border-4 border-amber-300 z-0"
                      />
                    )}

                    {/* Match head / tail badges positioned safely inside column width */}
                    {highlighted && isMatchHead && (
                      <span className="animate-stamp-pop absolute -top-3 left-1/2 -translate-x-1/2 z-40 whitespace-nowrap px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 text-slate-950 text-[10px] font-black shadow-lg border border-white">
                        ⭐匹配起点
                      </span>
                    )}
                    {highlighted && isMatchTail && (
                      <span className="animate-stamp-pop absolute -bottom-3 left-1/2 -translate-x-1/2 z-40 whitespace-nowrap px-2 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-amber-400 text-white text-[10px] font-black shadow-lg border border-white">
                        {pendingCollect.reason === 'joker' ? '✨王牌通吃' : '🎯命中收牌'}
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
        );
      })}
    </div>
  );
};
