import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  BookOpen,
  RotateCcw,
  Settings2,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { CardThemeId, StickerBadge } from '../../core/types';
import { CARD_THEMES, THEME_LIST } from '../../themes/cardThemes';
import { soundEngine } from '../../core/sound';
import {
  createInitialGameState,
  playTopCard,
  resolveCollect,
  type TractorConfig,
  type TractorState,
} from './engine';
import { PlayingCard } from './PlayingCard';
import { TractorRulesModal } from './TractorRulesModal';
import { TractorSetupModal } from './TractorSetupModal';

interface TractorGameProps {
  playerName: string;
  initialTheme: CardThemeId;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  onMatchFinish: (result: {
    won: boolean;
    theme: CardThemeId;
    maxSingleHaul: number;
  }) => { newlyUnlocked: StickerBadge[]; earnedStars: number };
}

export const TractorGame: React.FC<TractorGameProps> = ({
  playerName,
  initialTheme,
  soundEnabled,
  onToggleSound,
  onExit,
  onMatchFinish,
}) => {
  const [config, setConfig] = useState<TractorConfig>({
    theme: initialTheme,
    mode: 'ai',
    playerCount: 2,
    rulePreset: 'quick',
    includeJokers: true,
    playerName,
    secondPlayerName: '爸爸/妈妈',
  });
  const [showSetup, setShowSetup] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const [state, setState] = useState<TractorState>(() => createInitialGameState(config));
  const [rewardBanner, setRewardBanner] = useState<{
    earnedStars: number;
    newlyUnlocked: StickerBadge[];
  } | null>(null);

  const trackEndRef = useRef<HTMLDivElement | null>(null);
  const recordedMatchRef = useRef(false);

  const themeCfg = CARD_THEMES[state.config.theme];
  const currentPlayer = state.players[state.currentPlayerIndex];
  const humanPlayer = state.players[0];
  const opponents = state.players.slice(1);

  const startNewGame = useCallback((nextConfig: TractorConfig) => {
    setConfig(nextConfig);
    setState(createInitialGameState(nextConfig));
    setRewardBanner(null);
    recordedMatchRef.current = false;
    setShowSetup(false);
  }, []);

  const handleSwitchThemeLive = (nextTheme: CardThemeId) => {
    soundEngine.playClick();
    setConfig((prev) => ({ ...prev, theme: nextTheme }));
    setState((prev) => ({
      ...prev,
      config: { ...prev.config, theme: nextTheme },
    }));
  };

  const triggerPlayCard = useCallback(() => {
    setState((prev) => {
      if (prev.phase !== 'playing') return prev;
      soundEngine.playCardFlip();
      return playTopCard(prev);
    });
  }, []);

  // Auto-scroll track when cards change
  useEffect(() => {
    trackEndRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'end', block: 'nearest' });
  }, [state.track.length]);

  // Handle resolving_collect animation delay
  useEffect(() => {
    if (state.phase !== 'resolving_collect' || !state.pendingCollect) return;

    if (state.pendingCollect.reason === 'joker') {
      soundEngine.playJokerMagic();
    } else {
      soundEngine.playCollect(state.pendingCollect.collectedCount);
    }

    const timer = window.setTimeout(() => {
      setState((prev) => resolveCollect(prev));
    }, 1050);

    return () => window.clearTimeout(timer);
  }, [state.phase, state.pendingCollect]);

  // Handle AI turn
  useEffect(() => {
    if (showSetup || state.phase !== 'playing') return;
    const active = state.players[state.currentPlayerIndex];
    if (!active || !active.isAi) return;

    const timer = window.setTimeout(() => {
      triggerPlayCard();
    }, 850);

    return () => window.clearTimeout(timer);
  }, [showSetup, state.phase, state.currentPlayerIndex, state.turnCount, state.players, triggerPlayCard]);

  // Keyboard shortcut (Space / Enter) for human player turn
  useEffect(() => {
    if (showSetup || showRules) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        const active = state.players[state.currentPlayerIndex];
        if (state.phase === 'playing' && active && !active.isAi) {
          e.preventDefault();
          triggerPlayCard();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSetup, showRules, state.phase, state.currentPlayerIndex, state.players, triggerPlayCard]);

  // Handle Game Finish confetti + progress update
  useEffect(() => {
    if (state.phase !== 'finished' || recordedMatchRef.current) return;
    recordedMatchRef.current = true;

    const p1Won = state.winnerId === 'p1';
    const maxSingleHaul = state.players[0]?.maxSingleHaul ?? 0;

    soundEngine.playWin();
    void confetti({
      particleCount: p1Won ? 110 : 55,
      spread: 80,
      origin: { y: 0.62 },
    });

    const reward = onMatchFinish({
      won: p1Won,
      theme: state.config.theme,
      maxSingleHaul,
    });
    setRewardBanner(reward);
  }, [state.phase, state.winnerId, state.config.theme, state.players, onMatchFinish]);

  if (showSetup) {
    return (
      <TractorSetupModal
        initialConfig={config}
        onStart={startNewGame}
        onCancel={onExit}
      />
    );
  }

  const isP1Turn = state.phase === 'playing' && state.currentPlayerIndex === 0;
  const isP2Turn =
    state.config.mode === 'local2p' && state.phase === 'playing' && state.currentPlayerIndex === 1;
  const winner = state.players.find((p) => p.id === state.winnerId);

  return (
    <div className={`min-h-screen ${themeCfg.tableBgClass} text-white flex flex-col`}>
      {/* Top Bar */}
      <header className="px-3 sm:px-5 py-2.5 bg-black/20 backdrop-blur-xs border-b border-white/15">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onExit();
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 font-bold text-xs sm:text-sm cursor-pointer transition"
            >
              <ArrowLeft className="w-4 h-4" />
              大厅
            </button>

            <div className={`px-3 py-1 rounded-xl border text-xs font-bold ${themeCfg.headerPillClass}`}>
              🚂 第 {state.turnCount} / {state.maxTurns} 回合
              {state.targetCardsToWin ? ` · 先满 ${state.targetCardsToWin} 张胜` : ''}
            </div>
          </div>

          {/* Live Theme Switcher */}
          <div className="flex items-center gap-1.5 bg-black/20 p-1 rounded-2xl border border-white/15">
            {THEME_LIST.map((t) => {
              const active = state.config.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSwitchThemeLive(t.id)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold cursor-pointer transition ${
                    active ? 'bg-white text-slate-900 shadow-xs' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {t.badgeEmoji} <span className="hidden sm:inline">{t.shortName}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowRules(true);
              }}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer transition"
              title="玩法说明"
              aria-label="玩法说明"
            >
              <BookOpen className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowSetup(true);
              }}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer transition"
              title="切换模式与人数"
              aria-label="切换模式与人数"
            >
              <Settings2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer transition"
              title={soundEnabled ? '关闭音效' : '开启音效'}
              aria-label={soundEnabled ? '关闭音效' : '开启音效'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-70" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Arena */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-5 py-4 flex flex-col justify-between gap-4">
        {/* Opponents Row */}
        <section
          className={`grid gap-3 ${
            opponents.length === 1
              ? 'grid-cols-1 max-w-md mx-auto w-full'
              : opponents.length === 2
                ? 'grid-cols-2'
                : 'grid-cols-3'
          }`}
        >
          {opponents.map((opp, idx) => {
            const playerIndex = idx + 1;
            const isActive = state.phase === 'playing' && state.currentPlayerIndex === playerIndex;
            const isCollecting = state.pendingCollect?.playerId === opp.id;
            const progressPct = state.targetCardsToWin
              ? Math.min(100, Math.round((opp.hand.length / state.targetCardsToWin) * 100))
              : Math.min(100, Math.round((opp.hand.length / 52) * 100));

            return (
              <div
                key={opp.id}
                className={`rounded-3xl p-3 sm:p-4 border-2 transition backdrop-blur-xs ${
                  isCollecting
                    ? 'bg-amber-400/35 border-amber-300 shadow-lg scale-[1.02]'
                    : isActive
                      ? 'bg-white/25 border-yellow-300 shadow-lg'
                      : opp.eliminated
                        ? 'bg-black/25 border-white/10 opacity-55'
                        : 'bg-black/20 border-white/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-white/25 flex items-center justify-center text-2xl shrink-0">
                      {opp.avatarEmoji}
                    </div>
                    <div className="min-w-0">
                      <div className="font-black text-sm sm:text-base truncate flex items-center gap-1.5">
                        {opp.name}
                        {isActive && (
                          <span className="px-2 py-0.5 rounded-full bg-yellow-300 text-slate-900 text-[10px] font-black">
                            出牌中
                          </span>
                        )}
                        {opp.eliminated && (
                          <span className="px-2 py-0.5 rounded-full bg-slate-800/70 text-white text-[10px]">
                            已出完
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-white/85 truncate">{opp.lastLine}</div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xl sm:text-2xl font-black leading-none">
                      {opp.hand.length}
                    </div>
                    <div className="text-[11px] text-white/75">张牌</div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-2.5 h-2 rounded-full bg-black/25 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Local 2P Play Button for Player 2 */}
                {state.config.mode === 'local2p' && idx === 0 && (
                  <button
                    type="button"
                    disabled={!isP2Turn}
                    onClick={triggerPlayCard}
                    className={`mt-3 w-full py-2.5 rounded-2xl font-black text-sm transition ${
                      isP2Turn
                        ? `${themeCfg.primaryBtnClass} shadow-lg cursor-pointer active:scale-95`
                        : 'bg-white/15 text-white/50 cursor-not-allowed'
                    }`}
                  >
                    {isP2Turn ? `👆 ${opp.name} 点这里出牌！` : '等待 1 号玩家出牌...'}
                  </button>
                )}
              </div>
            );
          })}
        </section>

        {/* Center Train Track */}
        <section
          className={`relative rounded-3xl border-2 ${themeCfg.trackBgClass} p-4 sm:p-5 flex flex-col justify-center min-h-[225px] sm:min-h-[255px] shadow-inner`}
        >
          {/* Event Banner */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/25 text-xs sm:text-sm font-bold text-amber-100">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{state.lastEventMessage}</span>
            </div>
            <span className="text-xs font-bold text-white/80 shrink-0">
              牌列：{state.track.length} 张
            </span>
          </div>

          {/* Pending Collect Callout Overlay Pill */}
          {state.phase === 'resolving_collect' && state.pendingCollect && (
            <div className="mb-2 flex justify-center">
              <div className="animate-pop-in px-4 py-1.5 rounded-full bg-amber-300 text-slate-950 font-black text-sm shadow-lg">
                🎉 {state.pendingCollect.reason === 'joker' ? '魔法王牌通吃！' : `相同「${state.pendingCollect.matchedRankLabel}」配对成功！`}
                收走 {state.pendingCollect.collectedCount} 张牌！
              </div>
            </div>
          )}

          {/* Card Rail */}
          {state.track.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-6 text-white/75 gap-2">
              <div className="text-4xl">🚂</div>
              <p className="text-sm sm:text-base font-bold">小火车轨道空空的，快打出第一张牌吧！</p>
            </div>
          ) : (
            <div className="track-scroll flex items-center overflow-x-auto pb-3 pt-2 px-2">
              <div className="flex items-center min-w-max mx-auto">
                {state.track.map((card, idx) => {
                  const isHighlighted =
                    state.phase === 'resolving_collect' &&
                    state.pendingCollect !== null &&
                    idx >= state.pendingCollect.matchStartIndex;
                  const isNewest = idx === state.track.length - 1;

                  return (
                    <div
                      key={card.id}
                      className={idx === 0 ? '' : '-ml-5 sm:-ml-4 hover:z-30 transition-all'}
                    >
                      <PlayingCard
                        card={card}
                        theme={state.config.theme}
                        highlighted={isHighlighted}
                        isNewest={isNewest}
                        size="md"
                      />
                    </div>
                  );
                })}
                <div ref={trackEndRef} className="w-2 shrink-0" />
              </div>
            </div>
          )}
        </section>

        {/* Bottom Human Player Dock */}
        <section
          className={`rounded-3xl p-4 sm:p-5 border-2 transition backdrop-blur-xs ${
            state.pendingCollect?.playerId === humanPlayer.id
              ? 'bg-amber-400/35 border-amber-300 shadow-xl'
              : isP1Turn
                ? 'bg-white/25 border-yellow-300 shadow-xl'
                : 'bg-black/25 border-white/20'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Player Info + Stacked Deck */}
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <button
                type="button"
                disabled={!isP1Turn}
                onClick={triggerPlayCard}
                className={`relative shrink-0 transition ${
                  isP1Turn ? 'cursor-pointer hover:-translate-y-1.5 active:scale-95' : 'cursor-default opacity-85'
                }`}
                aria-label="点击牌堆出牌"
              >
                {/* Stacked effect */}
                {humanPlayer.hand.length > 2 && (
                  <div className="absolute top-1 left-1 w-16 h-23 rounded-xl bg-black/30" />
                )}
                <PlayingCard faceDown theme={state.config.theme} size="sm" />
                <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full bg-amber-300 text-slate-950 font-black text-xs shadow-md">
                  {humanPlayer.hand.length}张
                </span>
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-2xl">{humanPlayer.avatarEmoji}</span>
                  <span className="text-lg sm:text-xl font-black">{humanPlayer.name}</span>
                  {isP1Turn && (
                    <span className="px-2.5 py-0.5 rounded-full bg-yellow-300 text-slate-950 text-xs font-black animate-bounce">
                      轮到你啦！
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-white/85 mt-0.5">{humanPlayer.lastLine}</p>
                <div className="mt-2 h-2.5 w-full max-w-xs rounded-full bg-black/25 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-pink-300 via-amber-300 to-yellow-200 transition-all duration-500"
                    style={{
                      width: `${
                        state.targetCardsToWin
                          ? Math.min(100, Math.round((humanPlayer.hand.length / state.targetCardsToWin) * 100))
                          : Math.min(100, Math.round((humanPlayer.hand.length / 52) * 100))
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Big Play Action Button */}
            <div className="w-full sm:w-auto flex items-center gap-2.5">
              <button
                type="button"
                disabled={!isP1Turn}
                onClick={triggerPlayCard}
                className={`flex-1 sm:flex-none px-7 py-4 rounded-2xl font-black text-lg shadow-xl transition ${
                  isP1Turn
                    ? `${themeCfg.primaryBtnClass} cursor-pointer active:scale-95`
                    : 'bg-white/15 text-white/60 cursor-not-allowed'
                }`}
              >
                {state.phase === 'resolving_collect'
                  ? '✨ 正在收牌...'
                  : isP1Turn
                    ? '🎴 出一张牌！（空格）'
                    : `⏳ 等待 ${currentPlayer?.name ?? ''}...`}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  startNewGame(state.config);
                }}
                className="p-4 rounded-2xl bg-white/15 hover:bg-white/25 text-white cursor-pointer transition"
                title="重新发牌"
                aria-label="重新发牌"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Rules Modal */}
      <TractorRulesModal
        open={showRules}
        theme={state.config.theme}
        onClose={() => setShowRules(false)}
      />

      {/* Victory Overlay */}
      {state.phase === 'finished' && winner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4">
          <div className="animate-pop-in w-full max-w-md rounded-3xl bg-white text-slate-800 shadow-2xl border-4 border-amber-300 overflow-hidden text-center">
            <div className="bg-gradient-to-r from-amber-400 via-pink-400 to-rose-400 p-6 text-white">
              <div className="w-16 h-16 mx-auto rounded-3xl bg-white/25 flex items-center justify-center text-4xl mb-2 shadow-inner">
                {winner.avatarEmoji}
              </div>
              <div className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-black/20 text-xs font-bold mb-1">
                <Trophy className="w-3.5 h-3.5 text-yellow-200" />
                本局冠军
              </div>
              <h2 className="text-2xl font-black">{winner.name} 赢啦！</h2>
              <p className="text-sm text-white/95 mt-1">{state.winReason}</p>
            </div>

            <div className="p-5 space-y-4">
              {rewardBanner && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 space-y-2">
                  <div className="font-black text-amber-700">
                    ⭐ 获得 +{rewardBanner.earnedStars} 颗快乐星星！
                  </div>
                  {rewardBanner.newlyUnlocked.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-2 pt-1">
                      {rewardBanner.newlyUnlocked.map((badge) => (
                        <span
                          key={badge.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-amber-300 text-xs font-bold text-amber-800 shadow-xs"
                        >
                          新贴纸：{badge.emoji} {badge.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Standings */}
              <div className="space-y-1.5 text-left">
                {[...state.players]
                  .sort((a, b) => b.hand.length - a.hand.length)
                  .map((p, i) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 text-sm"
                    >
                      <span className="font-bold">
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'} {p.avatarEmoji} {p.name}
                      </span>
                      <span className="font-black text-slate-700">
                        手牌 {p.hand.length} 张 · 累计收 {p.totalCollected} 张
                      </span>
                    </div>
                  ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    startNewGame(state.config);
                  }}
                  className="py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black text-base shadow-md cursor-pointer active:scale-95 transition"
                >
                  再来一局 🚂
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowSetup(true);
                  }}
                  className="py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-black text-base cursor-pointer active:scale-95 transition"
                >
                  换个主题 🎨
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onExit();
                }}
                className="w-full py-2 text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                返回游戏大厅
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
