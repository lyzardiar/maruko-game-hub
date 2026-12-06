import React, { useEffect, useState } from 'react';
import type { CardThemeId } from '../../core/types';
import type { PlayingCardData } from './engine';
import { PlayingCard } from './PlayingCard';

export interface FlyingCardSpec {
  key: string;
  card: PlayingCardData;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  delayMs: number;
  durationMs: number;
  endScale: number;
  rotateDeg: number;
  fadeOutAtEnd?: boolean;
}

interface FlyingCardLayerProps {
  items: FlyingCardSpec[];
  theme: CardThemeId;
}

export const FlyingCardLayer: React.FC<FlyingCardLayerProps> = ({ items, theme }) => {
  const [launchedKeys, setLaunchedKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (items.length === 0) {
      setLaunchedKeys(new Set());
      return;
    }

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setLaunchedKeys(new Set(items.map((item) => item.key)));
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [items]);

  if (items.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {items.map((item) => {
        const active = launchedKeys.has(item.key);
        return (
          <div
            key={item.key}
            style={{
              position: 'fixed',
              left: `${item.startX}px`,
              top: `${item.startY}px`,
              transform: active
                ? `translate3d(${item.dx}px, ${item.dy}px, 0) scale(${item.endScale}) rotate(${item.rotateDeg}deg)`
                : 'translate3d(0, 0, 0) scale(1.06) rotate(0deg)',
              opacity: active && item.fadeOutAtEnd ? 0.12 : 1,
              transitionProperty: 'transform, opacity',
              transitionDuration: `${item.durationMs}ms`,
              transitionTimingFunction: 'cubic-bezier(0.25, 0.85, 0.25, 1)',
              transitionDelay: `${item.delayMs}ms`,
              willChange: 'transform, opacity',
            }}
          >
            <PlayingCard card={item.card} theme={theme} size="sm" highlighted />
          </div>
        );
      })}
    </div>
  );
};
