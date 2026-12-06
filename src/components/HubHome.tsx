import React from 'react';
import { Award, Play, Sparkles, Volume2, VolumeX, Clock } from 'lucide-react';
import { GAME_REGISTRY } from '../core/registry';
import type { CardThemeId, PlayerProgress } from '../core/types';
import { THEME_LIST } from '../themes/cardThemes';
import { CardBackSvg } from '../themes/ThemeSvgArt';
import { soundEngine } from '../core/sound';

interface HubHomeProps {
  progress: PlayerProgress;
  onSelectGame: (gameId: string, presetTheme?: CardThemeId) => void;
  onToggleSound: () => void;
  onOpenStickers: () => void;
}

export const HubHome: React.FC<HubHomeProps> = ({
  progress,
  onSelectGame,
  onToggleSound,
  onOpenStickers,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-amber-50/70 to-sky-50 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-pink-100">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-400 to-amber-400 flex items-center justify-center text-2xl shadow-md">
              🌸
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black text-slate-800 leading-tight">
                {progress.playerName}的魔法游戏屋
              </h1>
              <p className="text-xs font-medium text-slate-500">Maruko Game Hub · 快乐成长每一天</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenStickers();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-sm border border-amber-300 cursor-pointer transition shadow-xs"
            >
              <Award className="w-4 h-4 text-amber-600" />
              <span>⭐ {progress.stars}</span>
              <span className="hidden sm:inline text-xs opacity-75">贴纸集</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="w-10 h-10 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition"
              aria-label={progress.soundEnabled ? '关闭音效' : '开启音效'}
              title={progress.soundEnabled ? '音效已开启' : '音效已静音'}
            >
              {progress.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-slate-400" />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 py-6 sm:py-8 flex-1 space-y-8">
        {/* Hero Welcome Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-pink-400 via-rose-400 to-amber-400 p-6 sm:p-8 text-white shadow-xl">
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/25 text-xs font-bold backdrop-blur-xs">
                <Sparkles className="w-3.5 h-3.5" />
                专为 7 岁小小冒险家打造
              </div>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
                欢迎回来，{progress.playerName}！今天想玩哪套主题纸牌？
              </h2>
              <p className="text-sm sm:text-base text-white/90 font-medium">
                首款上线游戏《纸牌拖拉机》已准备好啦！可以和可爱 AI 小伙伴比拼，也可以和爸爸妈妈同屏对战。
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectGame('tractor', progress.favoriteTheme);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-rose-600 hover:bg-amber-50 font-black text-base shadow-lg cursor-pointer transition active:scale-95"
                >
                  <Play className="w-5 h-5 fill-current" />
                  马上玩纸牌拖拉机
                </button>
              </div>
            </div>

            {/* Quick Theme Cards Preview */}
            <div className="flex items-center gap-2.5 self-center md:self-auto">
              {THEME_LIST.map((theme, idx) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectGame('tractor', theme.id);
                  }}
                  style={{ animationDelay: `${idx * 0.35}s` }}
                  className="animate-float-slow group flex flex-col items-center gap-1.5 cursor-pointer"
                  title={`直接用「${theme.name}」主题开始`}
                >
                  <div className="w-18 h-25 sm:w-20 sm:h-28 rounded-xl shadow-lg transition transform group-hover:-translate-y-2 group-hover:scale-105">
                    <CardBackSvg theme={theme.id} />
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-black/25 text-[11px] font-bold backdrop-blur-xs">
                    {theme.badgeEmoji} {theme.shortName}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Game Shelf */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
              🎮 游戏乐园书架
            </h3>
            <span className="text-xs font-semibold text-slate-500">
              持续扩充更多趣味小游戏
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {GAME_REGISTRY.map((game) => {
              const ready = game.status === 'ready';
              return (
                <div
                  key={game.id}
                  className={`rounded-3xl bg-white border-2 p-5 transition flex flex-col justify-between gap-4 ${
                    ready
                      ? 'border-pink-200 shadow-md hover:shadow-xl hover:border-pink-300'
                      : 'border-slate-200/80 opacity-80'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${game.accentGradient} flex items-center justify-center text-3xl shadow-md shrink-0`}
                    >
                      {game.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-lg font-black text-slate-800">{game.title}</h4>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            ready
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {game.ageTag}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-rose-500 mt-0.5">{game.subtitle}</p>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {game.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap gap-1.5">
                      {game.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {ready ? (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onSelectGame(game.id);
                        }}
                        className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-bold text-sm shadow-sm cursor-pointer transition active:scale-95"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        开始玩
                      </button>
                    ) : (
                      <span className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-slate-100 text-slate-400 font-bold text-xs">
                        <Clock className="w-3.5 h-3.5" />
                        敬请期待
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="py-5 text-center text-xs text-slate-400">
        小丸子的魔法游戏屋 · 离线可玩 · 绿色无广告 · 为快乐童年而生
      </footer>
    </div>
  );
};
