import React from 'react';
import { Award, Play, Volume2, VolumeX, Crown } from 'lucide-react';
import { GAME_REGISTRY } from '../core/registry';
import { STICKER_CATALOG } from '../core/storage';
import type { CardThemeId, PlayerProgress } from '../core/types';
import { CharacterAvatar } from '../themes/CharacterAvatar';
import { soundEngine } from '../core/sound';

interface HubHomeProps {
  progress: PlayerProgress;
  onSelectGame: (gameId: string, presetTheme?: CardThemeId) => void;
  onToggleSound: () => void;
  onOpenStickers: () => void;
}

function getRankTitle(stars: number): { level: number; title: string } {
  if (stars >= 25) return { level: 4, title: '星梦大船长' };
  if (stars >= 12) return { level: 3, title: '魔法小达人' };
  if (stars >= 4) return { level: 2, title: '快乐冒险家' };
  return { level: 1, title: '见习小车长' };
}

export const HubHome: React.FC<HubHomeProps> = ({
  progress,
  onSelectGame,
  onToggleSound,
  onOpenStickers,
}) => {
  const rank = getRankTitle(progress.stars);

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-[#fff2f8] via-[#fffaf2] to-[#eef8ff] flex flex-col">
      {/* Compact Clean Top Bar */}
      <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-md border-b border-pink-100">
        <div className="max-w-4xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <CharacterAvatar id="p1" name={progress.playerName} className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-black text-slate-800 truncate leading-tight">
                {progress.playerName}的游戏屋
              </h1>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-700">
                <Crown className="w-3 h-3 text-amber-500 shrink-0" />
                <span>Lv.{rank.level} {rank.title}</span>
                <span className="text-slate-300">·</span>
                <span>⭐ {progress.stars}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenStickers();
              }}
              className="btn-3d flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs border border-amber-300 border-b-3 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>贴纸 {progress.unlockedStickers.length}/{STICKER_CATALOG.length}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="btn-3d w-9 h-9 rounded-xl bg-white text-slate-700 border border-slate-200 border-b-3 flex items-center justify-center cursor-pointer"
              aria-label={progress.soundEnabled ? '关闭音效' : '开启音效'}
            >
              {progress.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-pink-500" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Streamlined 4-Game Direct Launcher Grid */}
      <main className="max-w-4xl w-full mx-auto px-4 py-5 sm:py-7 flex-1 flex flex-col justify-center">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-black text-slate-800">
            🎮 今天想玩哪一个？
          </h2>
          <span className="text-xs font-bold text-slate-400">
            共 {GAME_REGISTRY.length} 款小游戏
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          {GAME_REGISTRY.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectGame(game.id, progress.favoriteTheme);
              }}
              className="btn-3d group text-left rounded-3xl bg-white border-2 border-white border-b-4 border-b-pink-200/80 shadow-md hover:shadow-xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 cursor-pointer"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${game.accentGradient} flex items-center justify-center text-3xl shadow-md shrink-0 group-hover:scale-105 transition-transform`}
                >
                  {game.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-black text-slate-800 truncate">
                      {game.title}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-black shrink-0">
                      {game.ageTag}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-amber-600 mt-0.5">{game.subtitle}</p>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {game.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                <div className="flex flex-wrap gap-1.5">
                  {game.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-bold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black text-xs shadow-xs shrink-0 group-hover:from-pink-400 group-hover:to-rose-400">
                  <Play className="w-3.5 h-3.5 fill-current" />
                  开始
                </span>
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
};
