import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import type { CardThemeId, StickerBadge } from '../../core/types';
import { CARD_THEMES, THEME_LIST, type Suit } from '../../themes/cardThemes';
import { CardBackSvg, CardCenterArt } from '../../themes/ThemeSvgArt';
import { soundEngine } from '../../core/sound';

interface MemoryGameProps {
  initialTheme: CardThemeId;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  onFinishReward: (input: {
    earnedStars: number;
    won?: boolean;
    stickerId?: string;
  }) => { newlyUnlocked: StickerBadge[]; earnedStars: number };
}

type DifficultyKey = 'easy' | 'normal' | 'hard';

interface MemoryTile {
  uid: string;
  pairId: string;
  suit: Suit;
  rankLabel: string;
  flipped: boolean;
  matched: boolean;
}

const DIFFICULTIES: Record<DifficultyKey, { label: string; pairs: number; colsClass: string }> = {
  easy: { label: '3×4 轻松', pairs: 6, colsClass: 'grid-cols-3 sm:grid-cols-4' },
  normal: { label: '4×4 标准', pairs: 8, colsClass: 'grid-cols-4' },
  hard: { label: '4×5 挑战', pairs: 10, colsClass: 'grid-cols-4 sm:grid-cols-5' },
};

const PAIR_POOL: Array<{ suit: Suit; rankLabel: string }> = [
  { suit: 'hearts', rankLabel: 'A' },
  { suit: 'spades', rankLabel: 'K' },
  { suit: 'clubs', rankLabel: 'Q' },
  { suit: 'diamonds', rankLabel: 'J' },
  { suit: 'hearts', rankLabel: '7' },
  { suit: 'spades', rankLabel: '8' },
  { suit: 'clubs', rankLabel: '9' },
  { suit: 'diamonds', rankLabel: '10' },
  { suit: 'hearts', rankLabel: '5' },
  { suit: 'spades', rankLabel: '3' },
];

function createTiles(pairs: number): MemoryTile[] {
  const chosen = PAIR_POOL.slice(0, pairs);
  const raw: MemoryTile[] = [];
  chosen.forEach((item, idx) => {
    const pairId = `pair-${idx}`;
    raw.push(
      { uid: `${pairId}-a`, pairId, ...item, flipped: false, matched: false },
      { uid: `${pairId}-b`, pairId, ...item, flipped: false, matched: false }
    );
  });
  for (let i = raw.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [raw[i], raw[j]] = [raw[j], raw[i]];
  }
  return raw;
}

export const MemoryGame: React.FC<MemoryGameProps> = ({
  initialTheme,
  soundEnabled,
  onToggleSound,
  onExit,
  onFinishReward,
}) => {
  const [theme, setTheme] = useState<CardThemeId>(initialTheme);
  const [difficulty, setDifficulty] = useState<DifficultyKey>('easy');
  const [tiles, setTiles] = useState<MemoryTile[]>(() => createTiles(DIFFICULTIES.easy.pairs));
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [won, setWon] = useState(false);
  const [rewardInfo, setRewardInfo] = useState<{
    earnedStars: number;
    newlyUnlocked: StickerBadge[];
  } | null>(null);

  const rewardRecordedRef = useRef(false);
  const themeCfg = CARD_THEMES[theme];
  const diffCfg = DIFFICULTIES[difficulty];

  const resetGame = useCallback((nextDiff: DifficultyKey) => {
    soundEngine.playClick();
    setDifficulty(nextDiff);
    setTiles(createTiles(DIFFICULTIES[nextDiff].pairs));
    setSelectedIds([]);
    setMoves(0);
    setLocked(false);
    setWon(false);
    setRewardInfo(null);
    rewardRecordedRef.current = false;
  }, []);

  useEffect(() => {
    if (tiles.length > 0 && tiles.every((t) => t.matched) && !won) {
      setWon(true);
      soundEngine.playWin();
      void confetti({ particleCount: 110, spread: 85, origin: { y: 0.55 } });
      if (!rewardRecordedRef.current) {
        rewardRecordedRef.current = true;
        const reward = onFinishReward({
          earnedStars: difficulty === 'hard' ? 3 : 2,
          won: true,
          stickerId: 'memory-master',
        });
        setRewardInfo(reward);
      }
    }
  }, [tiles, won, difficulty, onFinishReward]);

  const handleTileClick = (uid: string) => {
    if (locked || won) return;
    const clicked = tiles.find((t) => t.uid === uid);
    if (!clicked || clicked.flipped || clicked.matched) return;

    soundEngine.playCardFlip();
    const updated = tiles.map((t) => (t.uid === uid ? { ...t, flipped: true } : t));
    const nextSelected = [...selectedIds, uid];
    setTiles(updated);
    setSelectedIds(nextSelected);

    if (nextSelected.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [firstId, secondId] = nextSelected;
      const first = updated.find((t) => t.uid === firstId)!;
      const second = updated.find((t) => t.uid === secondId)!;

      if (first.pairId === second.pairId) {
        window.setTimeout(() => {
          soundEngine.playPop(3);
          setTiles((curr) =>
            curr.map((t) =>
              t.uid === firstId || t.uid === secondId ? { ...t, matched: true } : t
            )
          );
          setSelectedIds([]);
          setLocked(false);
        }, 320);
      } else {
        window.setTimeout(() => {
          setTiles((curr) =>
            curr.map((t) =>
              t.uid === firstId || t.uid === secondId ? { ...t, flipped: false } : t
            )
          );
          setSelectedIds([]);
          setLocked(false);
        }, 760);
      }
    }
  };

  const matchedPairs = tiles.filter((t) => t.matched).length / 2;

  return (
    <div className={`h-[100dvh] w-full ${themeCfg.tableBgClass} text-white flex flex-col overflow-hidden`}>
      {/* Compact Header */}
      <header className="shrink-0 h-12 px-3 sm:px-4 bg-black/30 border-b border-white/15 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onExit();
            }}
            className="btn-3d inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 font-black text-xs border border-white/20 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>大厅</span>
          </button>

          <div className="flex items-center gap-0.5 bg-black/30 p-0.5 rounded-xl border border-white/15">
            {THEME_LIST.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTheme(t.id);
                }}
                className={`px-2 py-1 rounded-lg text-xs font-black cursor-pointer ${
                  theme === t.id ? 'bg-white text-slate-900' : 'text-white/75'
                }`}
              >
                {t.badgeEmoji}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1">
          {(Object.keys(DIFFICULTIES) as DifficultyKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => resetGame(key)}
              className={`px-2 py-1 rounded-lg text-[11px] font-black cursor-pointer ${
                difficulty === key ? 'bg-amber-300 text-slate-950' : 'bg-white/15 text-white/80'
              }`}
            >
              {DIFFICULTIES[key].label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => resetGame(difficulty)}
            className="btn-3d w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            aria-label="重新开始"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            className="btn-3d w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            aria-label="开关音效"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 opacity-60" />}
          </button>
        </div>
      </header>

      {/* Main Board */}
      <main className="flex-1 min-h-0 max-w-2xl w-full mx-auto px-3 py-3 flex flex-col items-center justify-center gap-3 overflow-y-auto">
        <div className="flex items-center gap-3 text-xs sm:text-sm font-black">
          <span className="px-3 py-1 rounded-full bg-black/30 border border-white/15 text-amber-200">
            已找到：{matchedPairs} / {diffCfg.pairs} 对
          </span>
          <span className="px-3 py-1 rounded-full bg-black/30 border border-white/15">
            翻牌次数：{moves}
          </span>
        </div>

        <div className={`grid ${diffCfg.colsClass} gap-2.5 sm:gap-3 w-full max-w-lg`}>
          {tiles.map((tile) => {
            const suitMeta = themeCfg.suits[tile.suit];
            const revealed = tile.flipped || tile.matched;
            return (
              <button
                key={tile.uid}
                type="button"
                onClick={() => handleTileClick(tile.uid)}
                className={`btn-3d aspect-[5/7] rounded-2xl overflow-hidden border-2 shadow-lg transition-all cursor-pointer ${
                  tile.matched
                    ? 'border-amber-300 ring-2 ring-amber-200/80 scale-95 opacity-85'
                    : revealed
                      ? 'border-amber-400 scale-[1.03]'
                      : 'border-white/25 hover:border-amber-200'
                }`}
              >
                {revealed ? (
                  <div
                    className={`w-full h-full ${themeCfg.cardSurfaceClass} flex flex-col items-center justify-between p-1.5 sm:p-2`}
                  >
                    <div className={`w-full flex items-center justify-between leading-none ${suitMeta.colorClass}`}>
                      <span className="text-sm sm:text-base font-black">{tile.rankLabel}</span>
                      <span className="text-xs sm:text-sm">{suitMeta.symbol}</span>
                    </div>
                    <CardCenterArt
                      theme={theme}
                      suit={tile.suit}
                      rankLabel={tile.rankLabel}
                      compact
                    />
                    <span className={`text-[10px] font-black ${suitMeta.colorClass}`}>
                      {suitMeta.label}
                    </span>
                  </div>
                ) : (
                  <CardBackSvg theme={theme} />
                )}
              </button>
            );
          })}
        </div>
      </main>

      {/* Victory Overlay */}
      {won && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4">
          <div className="animate-pop-in w-full max-w-sm rounded-[2rem] bg-white text-slate-800 border-4 border-amber-300 overflow-hidden text-center shadow-2xl">
            <div className="bg-gradient-to-r from-amber-400 via-pink-400 to-rose-400 p-5 text-white">
              <Trophy className="w-12 h-12 mx-auto text-yellow-200 mb-1" />
              <h2 className="text-2xl font-black">全部配对成功！🎉</h2>
              <p className="text-sm text-white/95 mt-1">一共翻了 {moves} 次牌，记忆力超棒！</p>
            </div>
            <div className="p-5 space-y-4">
              {rewardInfo && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
                  <div className="font-black text-amber-700">
                    ⭐ 获得 +{rewardInfo.earnedStars} 颗快乐星星！
                  </div>
                  {rewardInfo.newlyUnlocked.map((b) => (
                    <div key={b.id} className="text-xs font-bold text-rose-600 mt-1">
                      解锁新贴纸：{b.emoji} {b.name}
                    </div>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => resetGame(difficulty)}
                  className="btn-3d py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black border-b-4 border-rose-700 cursor-pointer"
                >
                  再来一局
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="btn-3d py-3 rounded-2xl bg-slate-100 text-slate-700 font-black border-b-4 border-slate-300 cursor-pointer"
                >
                  返回大厅
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
