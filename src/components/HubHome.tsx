import React from 'react';
import { Award, Play, Sparkles, Volume2, VolumeX, Clock, Star, Crown } from 'lucide-react';
import { GAME_REGISTRY } from '../core/registry';
import { STICKER_CATALOG } from '../core/storage';
import type { CardThemeId, PlayerProgress } from '../core/types';
import { THEME_LIST } from '../themes/cardThemes';
import { PlayingCard } from '../games/tractor/PlayingCard';
import { soundEngine } from '../core/sound';

interface HubHomeProps {
  progress: PlayerProgress;
  onSelectGame: (gameId: string, presetTheme?: CardThemeId) => void;
  onToggleSound: () => void;
  onOpenStickers: () => void;
}

function getPlayerRankTitle(stars: number): { level: number; title: string; nextGoal: number } {
  if (stars >= 25) return { level: 4, title: '星梦皇家大船长', nextGoal: 50 };
  if (stars >= 12) return { level: 3, title: '闪耀魔法牌手', nextGoal: 25 };
  if (stars >= 4) return { level: 2, title: '快乐小列车长', nextGoal: 12 };
  return { level: 1, title: '见习小小冒险家', nextGoal: 4 };
}

const FLOATING_PETALS = [
  { left: '8%', delay: '0s', duration: '11s', emoji: '🌸' },
  { left: '24%', delay: '2.5s', duration: '13s', emoji: '✨' },
  { left: '52%', delay: '1.2s', duration: '12s', emoji: '⭐' },
  { left: '76%', delay: '3.6s', duration: '10.5s', emoji: '🌸' },
  { left: '90%', delay: '0.8s', duration: '14s', emoji: '💫' },
];

export const HubHome: React.FC<HubHomeProps> = ({
  progress,
  onSelectGame,
  onToggleSound,
  onOpenStickers,
}) => {
  const rank = getPlayerRankTitle(progress.stars);
  const rankPct = Math.min(100, Math.round((progress.stars / rank.nextGoal) * 100));

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#ffeef6] via-[#fff7eb] to-[#eaf6ff] flex flex-col overflow-hidden">
      {/* Dreamy Storybook Ambient Backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-pink-300/30 blur-3xl" />
        <div className="absolute top-36 -right-24 w-96 h-96 rounded-full bg-amber-300/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-96 h-96 rounded-full bg-sky-300/25 blur-3xl" />
        {FLOATING_PETALS.map((p, idx) => (
          <span
            key={idx}
            className="animate-drift-petal absolute top-0 text-xl sm:text-2xl opacity-60"
            style={{
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          >
            {p.emoji}
          </span>
        ))}
      </div>

      {/* Top Glass Header */}
      <header className="sticky top-0 z-30 bg-white/75 backdrop-blur-md border-b-2 border-pink-100/90 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-400 via-rose-400 to-amber-400 flex items-center justify-center text-2xl shadow-lg border-2 border-white">
              🌸
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-300 border-2 border-white text-[10px] font-black text-amber-950 flex items-center justify-center">
                {rank.level}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black text-slate-800 leading-tight">
                  {progress.playerName}的魔法游戏屋
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-100 to-pink-100 border border-amber-300 text-amber-800 text-[11px] font-black">
                  <Crown className="w-3 h-3 text-amber-500" />
                  {rank.title}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="w-24 sm:w-32 h-2 rounded-full bg-pink-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-pink-400 to-amber-400 transition-all duration-500"
                    style={{ width: `${rankPct}%` }}
                  />
                </div>
                <span className="text-[11px] font-bold text-slate-500">
                  ⭐ {progress.stars}/{rank.nextGoal}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenStickers();
              }}
              className="btn-3d flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-gradient-to-b from-amber-200 to-amber-300 text-amber-950 font-black text-sm border-2 border-amber-400 border-b-4 cursor-pointer shadow-sm"
            >
              <Award className="w-4 h-4 text-amber-700" />
              <span>贴纸</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white/80 text-xs">
                {progress.unlockedStickers.length}/{STICKER_CATALOG.length}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="btn-3d w-10 h-10 rounded-2xl bg-white text-slate-700 border-2 border-slate-200 border-b-4 flex items-center justify-center cursor-pointer shadow-xs"
              aria-label={progress.soundEnabled ? '关闭音效' : '开启音效'}
              title={progress.soundEnabled ? '音效已开启' : '音效已静音'}
            >
              {progress.soundEnabled ? <Volume2 className="w-5 h-5 text-pink-500" /> : <VolumeX className="w-5 h-5 text-slate-400" />}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-5xl w-full mx-auto px-4 py-6 sm:py-8 flex-1 space-y-8">
        {/* Hero Storybook Banner */}
        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#ff6ba9] via-[#ff8370] to-[#ffbe4f] p-6 sm:p-8 text-white shadow-[0_18px_40px_rgba(244,114,182,0.32)] border-4 border-white/85">
          {/* Decorative clouds & magic circle inside banner */}
          <svg
            viewBox="0 0 300 300"
            className="pointer-events-none absolute -right-12 -top-12 w-72 h-72 opacity-20 animate-slow-spin"
            aria-hidden="true"
          >
            <circle cx="150" cy="150" r="120" fill="none" stroke="#ffffff" strokeWidth="3" strokeDasharray="10 8" />
            <circle cx="150" cy="150" r="88" fill="none" stroke="#fef08a" strokeWidth="2" />
            <polygon points="150,25 170,120 265,150 170,180 150,275 130,180 35,150 130,120" fill="#fef08a" opacity="0.55" />
          </svg>

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-7">
            <div className="space-y-3.5 text-center lg:text-left max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/25 text-xs font-black backdrop-blur-xs border border-white/35 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-yellow-200" />
                蛇形接龙纸牌 · 炫酷收牌特效 · 3 大梦幻主题
              </div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight drop-shadow-xs leading-tight">
                {progress.playerName}，出发开小火车啦！🚂
              </h2>
              <p className="text-sm sm:text-base text-white/95 font-medium leading-relaxed">
                在《纸牌拖拉机》里，每一张前牌都排成彩色接龙轨道清晰可见。撞到相同数字，炫彩魔法光束一闪，整串纸牌飞进怀里！
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectGame('tractor', progress.favoriteTheme);
                  }}
                  className="btn-3d inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-white text-rose-600 font-black text-lg border-2 border-amber-200 border-b-[5px] border-b-rose-200 shadow-xl cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  马上开始拖拉机
                </button>
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-black/15 backdrop-blur-xs border border-white/25 text-xs sm:text-sm font-bold">
                  <Star className="w-4 h-4 text-yellow-200 fill-yellow-200" />
                  <span>已赢 {progress.gamesWon} 局 · 最高单次收 {progress.biggestHaul} 张</span>
                </div>
              </div>
            </div>

            {/* Interactive 3D Fanned Card Showcase */}
            <div className="relative flex items-center justify-center pt-2 pb-1">
              <div className="flex items-end -space-x-5 sm:-space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectGame('tractor', 'classic');
                  }}
                  className="group transform -rotate-12 hover:-rotate-6 hover:-translate-y-4 hover:z-30 transition-all duration-300 cursor-pointer"
                  title="用「经典皇家扑克」主题开局"
                >
                  <PlayingCard
                    theme="classic"
                    size="sm"
                    card={{ id: 'hero-cl', deckIndex: 1, suit: 'hearts', rank: 1, rankLabel: 'A', isJoker: false }}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectGame('tractor', 'sakura');
                  }}
                  className="group relative z-20 -translate-y-3 hover:-translate-y-6 hover:scale-105 transition-all duration-300 cursor-pointer"
                  title="用「百变小樱」主题开局"
                >
                  <PlayingCard
                    theme="sakura"
                    size="md"
                    card={{ id: 'hero-sk', deckIndex: 1, suit: 'hearts', rank: 1, rankLabel: 'A', isJoker: false }}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectGame('tractor', 'pokemon');
                  }}
                  className="group transform rotate-12 hover:rotate-6 hover:-translate-y-4 hover:z-30 transition-all duration-300 cursor-pointer"
                  title="用「宠物小精灵」主题开局"
                >
                  <PlayingCard
                    theme="pokemon"
                    size="sm"
                    card={{ id: 'hero-pk', deckIndex: 1, suit: 'spades', rank: 1, rankLabel: 'A', isJoker: false }}
                  />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Theme Gallery Quick Launch */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
              🎨 挑选最爱的主题牌组
            </h3>
            <span className="text-xs font-bold text-rose-500">点一下直接带着这套牌开局</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {THEME_LIST.map((theme) => {
              const sampleSuit =
                theme.id === 'pokemon' ? 'spades' : theme.id === 'sakura' ? 'hearts' : 'hearts';
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectGame('tractor', theme.id);
                  }}
                  className="btn-3d group relative overflow-hidden rounded-3xl bg-white border-2 border-white shadow-lg hover:shadow-xl p-4 text-left cursor-pointer border-b-4 border-b-pink-200/80"
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-24 bg-gradient-to-r ${theme.previewGradient} opacity-90`}
                  />
                  <div className="relative z-10 flex items-end justify-center gap-2 pt-3 pb-3">
                    <div className="transform -rotate-6 group-hover:-rotate-12 transition-transform">
                      <PlayingCard faceDown theme={theme.id} size="xs" />
                    </div>
                    <div className="transform rotate-6 group-hover:rotate-12 group-hover:-translate-y-1.5 transition-transform">
                      <PlayingCard
                        theme={theme.id}
                        size="xs"
                        card={{
                          id: `preview-${theme.id}`,
                          deckIndex: 1,
                          suit: sampleSuit,
                          rank: 7,
                          rankLabel: '7',
                          isJoker: false,
                        }}
                      />
                    </div>
                  </div>
                  <div className="relative z-10 text-center space-y-1">
                    <div className="font-black text-base text-slate-800">
                      {theme.badgeEmoji} {theme.name}
                    </div>
                    <p className="text-xs text-slate-500 leading-snug">{theme.tagline}</p>
                    <div className="pt-1.5">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-50 text-rose-600 font-black text-xs group-hover:bg-rose-500 group-hover:text-white transition">
                        <Play className="w-3 h-3 fill-current" />
                        用这套玩
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Game Shelf */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
              🏰 游戏乐园书架
            </h3>
            <span className="text-xs font-bold text-slate-500">后续会不断解锁新游戏</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {GAME_REGISTRY.map((game) => {
              const ready = game.status === 'ready';
              return (
                <div
                  key={game.id}
                  className={`rounded-3xl bg-white/95 border-2 p-5 transition flex flex-col justify-between gap-4 ${
                    ready
                      ? 'border-pink-200 border-b-4 shadow-lg hover:shadow-xl'
                      : 'border-slate-200/80 opacity-80'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${game.accentGradient} flex items-center justify-center text-3xl shadow-md border-2 border-white shrink-0`}
                    >
                      {game.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-lg font-black text-slate-800">{game.title}</h4>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                            ready
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {game.ageTag}
                        </span>
                      </div>
                      <p className="text-xs font-extrabold text-rose-500 mt-0.5">{game.subtitle}</p>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {game.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <div className="flex flex-wrap gap-1.5">
                      {game.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-900/80 text-xs font-bold border border-amber-100"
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
                        className="btn-3d shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black text-sm border-b-4 border-rose-700 shadow-md cursor-pointer"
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

      <footer className="relative z-10 py-5 text-center text-xs font-semibold text-slate-400">
        🌸 {progress.playerName}的魔法游戏屋 · 离线可玩 · 绿色无广告 · 为快乐童年而生
      </footer>
    </div>
  );
};
