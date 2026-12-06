import React from 'react';
import { Award, X, Lock, Sparkles } from 'lucide-react';
import { STICKER_CATALOG } from '../core/storage';
import type { PlayerProgress } from '../core/types';

interface StickerDrawerProps {
  open: boolean;
  progress: PlayerProgress;
  onClose: () => void;
}

export const StickerDrawer: React.FC<StickerDrawerProps> = ({ open, progress, onClose }) => {
  if (!open) return null;

  const unlockedSet = new Set(progress.unlockedStickers);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4">
      <div className="animate-pop-in w-full max-w-lg rounded-3xl bg-white shadow-2xl border-4 border-amber-300 overflow-hidden">
        <div className="bg-gradient-to-r from-amber-400 via-pink-400 to-rose-400 px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-2.5">
            <Award className="w-7 h-7" />
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">{progress.playerName}的贴纸集</h2>
              <p className="text-xs text-white/90">
                已收集 {progress.unlockedStickers.length} / {STICKER_CATALOG.length} 枚闪亮徽章
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/25 hover:bg-white/35 flex items-center justify-center cursor-pointer transition"
            aria-label="关闭贴纸集"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-3 gap-3 mb-5 text-center">
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
              <div className="text-2xl font-black text-amber-600">⭐ {progress.stars}</div>
              <div className="text-xs font-semibold text-amber-900/70">快乐星星</div>
            </div>
            <div className="rounded-2xl bg-pink-50 border border-pink-200 p-3">
              <div className="text-2xl font-black text-pink-600">🏆 {progress.gamesWon}</div>
              <div className="text-xs font-semibold text-pink-900/70">胜利次数</div>
            </div>
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3">
              <div className="text-2xl font-black text-sky-600">🚂 {progress.biggestHaul}</div>
              <div className="text-xs font-semibold text-sky-900/70">单次最多收牌</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STICKER_CATALOG.map((sticker) => {
              const unlocked = unlockedSet.has(sticker.id);
              return (
                <div
                  key={sticker.id}
                  className={`rounded-2xl p-3.5 border-2 flex items-center gap-3 transition ${
                    unlocked
                      ? 'bg-gradient-to-br from-amber-50 to-pink-50 border-amber-300 shadow-xs'
                      : 'bg-slate-50 border-slate-200 opacity-75'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${
                      unlocked ? 'bg-white shadow-xs' : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    {unlocked ? sticker.emoji : <Lock className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 font-bold text-sm text-slate-800">
                      <span className="truncate">{sticker.name}</span>
                      {unlocked && <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {unlocked ? sticker.description : `解锁条件：${sticker.unlockHint}`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
