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
import { CharacterAvatar } from '../../themes/CharacterAvatar';
import { soundEngine } from '../../core/sound';
import {
  createInitialGameState,
  playTopCard,
  resolveCollect,
  type TractorConfig,
  type TractorState,
} from './engine';
import { FlyingCardLayer, type FlyingCardSpec } from './FlyingCardLayer';
import { SolitaireTrack } from './SolitaireTrack';
import { ThemeBackdrop } from './ThemeBackdrop';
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

interface HaulPopupFx {
  id: number;
  playerId: string;
  count: number;
}

export const TractorGame: React.FC<TractorGameProps> = ({
  playerName,
  initialTheme,
  soundEnabled,
  onToggleSound,
  onExit,
  onMatchFinish,
}) => {
  // Default: 4 players, 2 boxes of cards
  const [config, setConfig] = useState<TractorConfig>({
    theme: initialTheme,
    mode: 'ai',
    playerCount: 4,
    deckCount: 2,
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

  // Spatial VFX states
  const [playFlyingCards, setPlayFlyingCards] = useState<FlyingCardSpec[]>([]);
  const [collectFlyingCards, setCollectFlyingCards] = useState<FlyingCardSpec[]>([]);
  const [impactKey, setImpactKey] = useState(0);
  const [collectStage, setCollectStage] = useState<'idle' | 'highlight' | 'flying'>('idle');
  const [haulPopup, setHaulPopup] = useState<HaulPopupFx | null>(null);
  const [bumpedPlayerId, setBumpedPlayerId] = useState<string | null>(null);

  const fxSeqRef = useRef(0);
  const recordedMatchRef = useRef(false);
  const stateRef = useRef<TractorState>(state);
  stateRef.current = state;

  // DOM element anchors for real Left <-> Right spatial flight!
  const playerSeatRefs = useRef<Record<string, HTMLElement | null>>({});
  const cardElRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const nextSlotRef = useRef<HTMLDivElement | null>(null);

  const registerCardEl = useCallback((cardId: string, el: HTMLDivElement | null) => {
    if (el) {
      cardElRefs.current[cardId] = el;
    } else {
      delete cardElRefs.current[cardId];
    }
  }, []);

  const themeCfg = CARD_THEMES[state.config.theme];
  const currentPlayer = state.players[state.currentPlayerIndex];
  const humanPlayer = state.players[0];
  const opponents = state.players.slice(1);
  const totalDeckCards = (state.config.includeJokers ? 54 : 52) * state.config.deckCount;

  const startNewGame = useCallback((nextConfig: TractorConfig) => {
    setConfig(nextConfig);
    setState(createInitialGameState(nextConfig));
    setRewardBanner(null);
    setPlayFlyingCards([]);
    setCollectFlyingCards([]);
    setCollectStage('idle');
    setHaulPopup(null);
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
    const prev = stateRef.current;
    if (prev.phase !== 'playing') return;
    const actor = prev.players[prev.currentPlayerIndex];
    const topCard = actor?.hand[0];
    if (!actor || !topCard) return;

    soundEngine.playCardFlip();
    const fxId = ++fxSeqRef.current;

    // Launch flying card from actor's left-side portrait -> right-side FreeCell cascade!
    const fromEl = playerSeatRefs.current[actor.id];
    const toEl = nextSlotRef.current;
    if (fromEl && toEl) {
      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();
      const startX = fromRect.left + fromRect.width / 2 - 42;
      const startY = fromRect.top + fromRect.height / 2 - 58;
      const targetX = toRect.left + toRect.width / 2 - 42;
      const targetY = toRect.top + Math.min(toRect.height, 64) - 24;

      const flyItem: FlyingCardSpec = {
        key: `play-${fxId}`,
        card: topCard,
        startX,
        startY,
        dx: targetX - startX,
        dy: targetY - startY,
        delayMs: 0,
        durationMs: 320,
        endScale: 0.96,
        rotateDeg: 8,
        fadeOutAtEnd: true,
      };
      setPlayFlyingCards([flyItem]);
      window.setTimeout(() => {
        setPlayFlyingCards((curr) => curr.filter((x) => x.key !== flyItem.key));
      }, 360);
    }

    setBumpedPlayerId(actor.id);
    setImpactKey(fxId);
    window.setTimeout(() => {
      setBumpedPlayerId((curr) => (curr === actor.id ? null : curr));
    }, 420);

    setState((current) => playTopCard(current));
  }, []);

  // Three-stage dramatic collect animation:
  // 1) Highlight matched vertical slice + Collector Spotlight (0..780ms)
  // 2) Staggered flying cards zoom LEFT from Right Board -> exact Winner Seat portrait!
  // 3) Confetti bursts directly on winner's portrait + deck bounce + "+N 张！" popup
  useEffect(() => {
    if (state.phase !== 'resolving_collect' || !state.pendingCollect) {
      setCollectStage('idle');
      setCollectFlyingCards([]);
      return;
    }

    const collectInfo = state.pendingCollect;
    const matchedCards = stateRef.current.track.slice(collectInfo.matchStartIndex);
    setCollectStage('highlight');

    if (collectInfo.reason === 'joker') {
      soundEngine.playJokerMagic();
    } else {
      soundEngine.playCollect(collectInfo.collectedCount);
    }

    const launchFlightTimer = window.setTimeout(() => {
      const targetEl = playerSeatRefs.current[collectInfo.playerId];
      const targetRect = targetEl?.getBoundingClientRect();
      const targetCenterX = targetRect
        ? targetRect.left + targetRect.width / 2
        : window.innerWidth * 0.22;
      const targetCenterY = targetRect
        ? targetRect.top + targetRect.height / 2
        : collectInfo.playerId === 'p1'
          ? window.innerHeight - 100
          : 120;

      const fxBatchId = ++fxSeqRef.current;
      const stepDelay = matchedCards.length > 8 ? 30 : 50;

      const specs: FlyingCardSpec[] = matchedCards.map((card, idx) => {
        const srcRect = cardElRefs.current[card.id]?.getBoundingClientRect();
        const startX = srcRect ? srcRect.left : window.innerWidth * 0.72;
        const startY = srcRect ? srcRect.top : window.innerHeight * 0.45;
        const srcW = srcRect ? srcRect.width : 84;
        const srcH = srcRect ? srcRect.height : 120;

        return {
          key: `collect-${fxBatchId}-${card.id}`,
          card,
          startX,
          startY,
          dx: targetCenterX - (startX + srcW / 2),
          dy: targetCenterY - (startY + srcH / 2),
          delayMs: idx * stepDelay,
          durationMs: 520,
          endScale: 0.34,
          rotateDeg: -(10 + (idx % 4) * 5),
          fadeOutAtEnd: true,
        };
      });

      setCollectFlyingCards(specs);
      setCollectStage('flying');
    }, 780);

    const totalStagger = Math.min(matchedCards.length, 10) * (matchedCards.length > 8 ? 30 : 50);
    const resolveDelay = 780 + 540 + totalStagger;

    const resolveTimer = window.setTimeout(() => {
      const fxId = ++fxSeqRef.current;
      const activeTheme = stateRef.current.config.theme;
      const targetEl = playerSeatRefs.current[collectInfo.playerId];
      const targetRect = targetEl?.getBoundingClientRect();
      const originX = targetRect
        ? Math.max(0.08, Math.min(0.92, (targetRect.left + targetRect.width / 2) / window.innerWidth))
        : 0.22;
      const originY = targetRect
        ? Math.max(0.08, Math.min(0.92, (targetRect.top + targetRect.height / 2) / window.innerHeight))
        : 0.5;

      void confetti({
        particleCount: collectInfo.collectedCount >= 6 ? 50 : 28,
        spread: 64,
        startVelocity: 24,
        origin: { x: originX, y: originY },
        colors:
          activeTheme === 'sakura'
            ? ['#f472b6', '#fef08a', '#c084fc', '#ffffff']
            : activeTheme === 'pokemon'
              ? ['#facc15', '#fb923c', '#38bdf8', '#4ade80']
              : ['#fbbf24', '#f43f5e', '#ffffff', '#60a5fa'],
      });

      setHaulPopup({
        id: fxId,
        playerId: collectInfo.playerId,
        count: collectInfo.collectedCount,
      });
      setBumpedPlayerId(collectInfo.playerId);
      setCollectFlyingCards([]);
      setCollectStage('idle');
      setState((prev) => resolveCollect(prev));

      window.setTimeout(() => {
        setHaulPopup((curr) => (curr?.id === fxId ? null : curr));
        setBumpedPlayerId((curr) => (curr === collectInfo.playerId ? null : curr));
      }, 1250);
    }, resolveDelay);

    return () => {
      window.clearTimeout(launchFlightTimer);
      window.clearTimeout(resolveTimer);
    };
  }, [state.phase, state.pendingCollect]);

  // Handle AI turn
  useEffect(() => {
    if (showSetup || state.phase !== 'playing') return;
    const active = state.players[state.currentPlayerIndex];
    if (!active || !active.isAi) return;

    const timer = window.setTimeout(() => {
      triggerPlayCard();
    }, 860);

    return () => window.clearTimeout(timer);
  }, [showSetup, state.phase, state.currentPlayerIndex, state.turnCount, state.players, triggerPlayCard]);

  // Keyboard shortcut (Space / Enter)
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

  // Game finish celebration
  useEffect(() => {
    if (state.phase !== 'finished' || recordedMatchRef.current) return;
    recordedMatchRef.current = true;

    const p1Won = state.winnerId === 'p1';
    const maxSingleHaul = state.players[0]?.maxSingleHaul ?? 0;

    soundEngine.playWin();
    void confetti({
      particleCount: p1Won ? 150 : 70,
      spread: 100,
      origin: { y: 0.6 },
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
  const collector = state.pendingCollect
    ? state.players.find((p) => p.id === state.pendingCollect?.playerId)
    : null;

  return (
    <div
      className={`relative h-[100dvh] w-full ${themeCfg.tableBgClass} text-white flex flex-col overflow-hidden`}
    >
      {/* Subtle luxury theme backdrop */}
      <ThemeBackdrop theme={state.config.theme} />

      {/* Spatial Left <-> Right Flying Card Layer */}
      <FlyingCardLayer
        items={[...playFlyingCards, ...collectFlyingCards]}
        theme={state.config.theme}
      />

      {/* Compact Single-Row Top Bar (Always 48px, never wraps on mobile!) */}
      <header className="relative z-20 shrink-0 h-12 px-2.5 sm:px-4 bg-black/30 backdrop-blur-md border-b border-white/15 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onExit();
            }}
            className="btn-3d inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 font-black text-xs border border-white/20 cursor-pointer shrink-0"
            aria-label="返回大厅"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">大厅</span>
          </button>

          {/* Compact Live Theme Pill */}
          <div className="flex items-center gap-0.5 bg-black/30 p-0.5 rounded-xl border border-white/15 shrink-0">
            {THEME_LIST.map((t) => {
              const active = state.config.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSwitchThemeLive(t.id)}
                  className={`px-2 py-1 rounded-lg text-xs font-black cursor-pointer transition ${
                    active ? 'bg-white text-slate-900 shadow-xs' : 'text-white/75 hover:text-white'
                  }`}
                  title={t.name}
                >
                  {t.badgeEmoji}
                  <span className="hidden md:inline ml-1">{t.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center Match Info */}
        <div
          className={`px-2.5 py-1 rounded-xl border text-[11px] sm:text-xs font-black truncate ${themeCfg.headerPillClass}`}
        >
          {state.config.deckCount}盒 · {state.turnCount}/{state.maxTurns}回
          {state.targetCardsToWin ? ` · 满${state.targetCardsToWin}胜` : ''}
        </div>

        {/* Right Utility Icons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowRules(true);
            }}
            className="btn-3d w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 border border-white/15 flex items-center justify-center cursor-pointer"
            title="玩法说明"
            aria-label="玩法说明"
          >
            <BookOpen className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowSetup(true);
            }}
            className="btn-3d w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 border border-white/15 flex items-center justify-center cursor-pointer"
            title="修改设置"
            aria-label="修改设置"
          >
            <Settings2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            className="btn-3d w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 border border-white/15 flex items-center justify-center cursor-pointer"
            title={soundEnabled ? '关闭音效' : '开启音效'}
            aria-label={soundEnabled ? '关闭音效' : '开启音效'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 opacity-60" />}
          </button>
        </div>
      </header>

      {/* Main Fixed Left-Right Split Arena (Strictly fits 100dvh, zero vertical push!) */}
      <main className="relative z-10 flex-1 min-h-0 max-w-6xl w-full mx-auto p-2 sm:p-4 flex gap-2 sm:gap-4 overflow-hidden">
        {/* ================= LEFT COLUMN: Players, Event Feed & Pinned Maruko Controls ================= */}
        <aside
          className={`w-[45%] min-w-[164px] max-w-[340px] shrink-0 rounded-3xl border ${themeCfg.sidebarBgClass} backdrop-blur-md p-2 sm:p-3 flex flex-col justify-between gap-2 min-h-0 shadow-2xl`}
        >
          {/* 1. Opponents Vertical Roster (Full readable names, zero squishing!) */}
          <div className="flex flex-col gap-1.5 sm:gap-2 overflow-y-auto pr-0.5">
            {opponents.map((opp, idx) => {
              const playerIndex = idx + 1;
              const isActive = state.phase === 'playing' && state.currentPlayerIndex === playerIndex;
              const isCollecting = state.pendingCollect?.playerId === opp.id;
              const isBumped = bumpedPlayerId === opp.id;
              const showHaul = haulPopup?.playerId === opp.id;
              const progressPct = state.targetCardsToWin
                ? Math.min(100, Math.round((opp.hand.length / state.targetCardsToWin) * 100))
                : Math.min(100, Math.round((opp.hand.length / totalDeckCards) * 100));

              return (
                <div
                  key={opp.id}
                  ref={(el) => {
                    playerSeatRefs.current[opp.id] = el;
                  }}
                  className={`relative rounded-2xl p-2 sm:p-2.5 border-2 transition-all ${
                    isCollecting
                      ? 'bg-amber-400/35 border-yellow-300 shadow-[0_0_20px_rgba(253,224,71,0.6)] scale-[1.02]'
                      : isActive
                        ? 'bg-white/18 border-amber-300/90 shadow-md'
                        : opp.eliminated
                          ? 'bg-black/30 border-white/10 opacity-50'
                          : 'bg-white/8 border-white/12'
                  }`}
                >
                  {/* Floating +N Haul Popup right on opponent card */}
                  {showHaul && haulPopup && (
                    <div className="animate-haul-pop pointer-events-none absolute -top-2 right-2 z-30 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 text-slate-950 font-black text-xs sm:text-sm shadow-xl border-2 border-white">
                      +{haulPopup.count} 张！🎉
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <div className={`shrink-0 ${isBumped ? 'animate-deck-bump' : ''}`}>
                      <CharacterAvatar
                        id={opp.id}
                        name={opp.name}
                        className="w-9 h-9 sm:w-11 sm:h-11 drop-shadow-sm"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-black text-xs sm:text-sm text-white truncate">
                          {opp.name}
                        </span>
                        <span
                          className={`shrink-0 px-1.5 py-0.5 rounded-lg text-[11px] sm:text-xs font-black ${
                            isCollecting
                              ? 'bg-yellow-300 text-slate-950'
                              : 'bg-black/35 text-amber-200'
                          }`}
                        >
                          {opp.hand.length}张
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-1 mt-0.5">
                        <span className="text-[10px] sm:text-[11px] text-white/75 truncate">
                          {isCollecting
                            ? `🧲 收牌 +${state.pendingCollect?.collectedCount}！`
                            : opp.eliminated
                              ? '已出完'
                              : opp.lastLine}
                        </span>
                        {isActive && (
                          <span className="shrink-0 w-2 h-2 rounded-full bg-yellow-300 animate-ping" />
                        )}
                      </div>

                      <div className="mt-1.5 h-1.5 rounded-full bg-black/35 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-100 transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Local 2P Play Button for Player 2 */}
                  {state.config.mode === 'local2p' && idx === 0 && (
                    <button
                      type="button"
                      disabled={!isP2Turn}
                      onClick={triggerPlayCard}
                      className={`btn-3d mt-2 w-full py-2.5 rounded-xl font-black text-xs sm:text-sm border-b-4 ${
                        isP2Turn
                          ? `${themeCfg.primaryBtnClass} shadow-lg cursor-pointer`
                          : 'bg-white/10 border-transparent text-white/45 cursor-not-allowed'
                      }`}
                    >
                      {isP2Turn ? `🎴 ${opp.name} 出牌！` : '等待对方出牌...'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* 2. Live Broadcast / Collector Spotlight Box */}
          <div
            className={`shrink-0 rounded-2xl px-2.5 py-2 border transition-all ${
              state.phase === 'resolving_collect' && collector
                ? 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 border-white text-slate-950 shadow-lg animate-stamp-pop'
                : 'bg-black/30 border-white/15 text-amber-100'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Sparkles
                className={`w-3.5 h-3.5 shrink-0 ${
                  state.phase === 'resolving_collect' ? 'text-rose-600' : 'text-amber-300'
                }`}
              />
              <p className="text-[11px] sm:text-xs font-black leading-snug line-clamp-2">
                {state.phase === 'resolving_collect' && state.pendingCollect && collector
                  ? `${collector.name} 命中「${state.pendingCollect.matchedRankLabel}」，收走 ${state.pendingCollect.collectedCount} 张牌！`
                  : state.lastEventMessage}
              </p>
            </div>
          </div>

          {/* 3. Pinned Bottom Human Player Hero Dock (NEVER pushed off-screen!) */}
          <section
            ref={(el) => {
              playerSeatRefs.current[humanPlayer.id] = el;
            }}
            className={`relative shrink-0 rounded-2xl p-2.5 sm:p-3 border-2 transition-all ${
              state.pendingCollect?.playerId === humanPlayer.id
                ? 'bg-amber-400/40 border-yellow-200 shadow-[0_0_28px_rgba(253,224,71,0.75)]'
                : isP1Turn
                  ? 'bg-white/18 border-yellow-300 shadow-[0_0_20px_rgba(253,224,71,0.35)]'
                  : 'bg-white/8 border-white/15'
            }`}
          >
            {/* Floating +N Haul Popup for Maruko */}
            {haulPopup?.playerId === humanPlayer.id && (
              <div className="animate-haul-pop pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap px-3 py-1 rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 text-slate-950 font-black text-sm shadow-2xl border-2 border-white">
                +{haulPopup.count} 张收入囊中！🎉
              </div>
            )}

            <div className="flex items-center gap-2 sm:gap-2.5">
              <div className={`relative shrink-0 ${bumpedPlayerId === humanPlayer.id ? 'animate-deck-bump' : ''}`}>
                <CharacterAvatar
                  id={humanPlayer.id}
                  name={humanPlayer.name}
                  className="w-11 h-11 sm:w-12 sm:h-12 drop-shadow-md"
                />
                {isP1Turn && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-yellow-300 border-2 border-white animate-bounce" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-black text-sm sm:text-base text-white truncate">
                    {humanPlayer.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-amber-300 text-slate-950 font-black text-xs shadow-xs shrink-0">
                    {humanPlayer.hand.length}张
                  </span>
                </div>
                <div className="text-[10px] sm:text-xs font-bold text-amber-100/90 mt-0.5 truncate">
                  {state.pendingCollect?.playerId === humanPlayer.id
                    ? `🧲 收牌 +${state.pendingCollect.collectedCount}！`
                    : isP1Turn
                      ? '✨ 轮到你出牌啦！'
                      : humanPlayer.lastLine}
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-black/35 overflow-hidden border border-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-pink-300 via-amber-300 to-yellow-200 transition-all duration-500"
                    style={{
                      width: `${
                        state.targetCardsToWin
                          ? Math.min(100, Math.round((humanPlayer.hand.length / state.targetCardsToWin) * 100))
                          : Math.min(100, Math.round((humanPlayer.hand.length / totalDeckCards) * 100))
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Pinned Mini Deck + Big Glossy 3D Play Button */}
            <div className="mt-2.5 flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                disabled={!isP1Turn}
                onClick={triggerPlayCard}
                className={`btn-3d flex-1 py-3 sm:py-3.5 px-2 rounded-xl font-black text-sm sm:text-base border-b-4 shadow-xl flex items-center justify-center gap-1.5 ${
                  isP1Turn
                    ? `${themeCfg.primaryBtnClass} cursor-pointer`
                    : 'bg-white/12 border-transparent text-white/55 cursor-not-allowed'
                }`}
              >
                {state.phase === 'resolving_collect' && collector ? (
                  <span className="truncate text-xs sm:text-sm">
                    {collectStage === 'flying' ? `🚀 飞向${collector.name}` : `✨ ${collector.name}收牌`}
                  </span>
                ) : isP1Turn ? (
                  <>
                    <span>🎴 出牌！</span>
                    <span className="hidden md:inline text-xs opacity-75">(空格)</span>
                  </>
                ) : (
                  <span className="truncate text-xs sm:text-sm">等 {currentPlayer?.name}</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  startNewGame(state.config);
                }}
                className="btn-3d w-10 h-11 sm:w-11 sm:h-12 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 border-b-4 flex items-center justify-center shrink-0 cursor-pointer"
                title="重新发牌"
                aria-label="重新发牌"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </section>
        </aside>

        {/* ================= RIGHT COLUMN: Dedicated Luxury FreeCell Card Board ================= */}
        <section
          className={`relative flex-1 min-w-0 rounded-3xl border-2 ${themeCfg.boardBgClass} shadow-[inset_0_4px_30px_rgba(0,0,0,0.45)] flex flex-col overflow-hidden`}
        >
          {/* Decorative Corner Gold Trim */}
          <div className="pointer-events-none absolute inset-2 rounded-2xl border border-amber-200/20 z-0" />

          {/* Subtle Theme Watermark centered on Felt */}
          {state.config.theme === 'sakura' && (
            <svg
              viewBox="0 0 260 260"
              className="pointer-events-none animate-slow-spin absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 opacity-[0.09] z-0"
              aria-hidden="true"
            >
              <circle cx="130" cy="130" r="112" fill="none" stroke="#fef08a" strokeWidth="2.5" strokeDasharray="10 7" />
              <circle cx="130" cy="130" r="88" fill="none" stroke="#fbcfe8" strokeWidth="1.5" />
              <polygon points="130,22 148,104 238,130 148,156 130,238 112,156 22,130 112,104" fill="none" stroke="#fef08a" strokeWidth="2" />
            </svg>
          )}
          {state.config.theme === 'pokemon' && (
            <svg
              viewBox="0 0 260 260"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 opacity-[0.09] z-0"
              aria-hidden="true"
            >
              <circle cx="130" cy="130" r="105" fill="none" stroke="#ffffff" strokeWidth="7" />
              <line x1="20" y1="130" x2="240" y2="130" stroke="#ffffff" strokeWidth="7" />
              <circle cx="130" cy="130" r="30" fill="none" stroke="#ffffff" strokeWidth="7" />
            </svg>
          )}

          {/* Board Header Bar */}
          <div className="relative z-10 shrink-0 px-3 py-2 bg-black/20 border-b border-white/10 flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-black text-amber-100 flex items-center gap-1.5">
              <span>{themeCfg.badgeEmoji}</span>
              <span>接龙牌桌</span>
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-black text-white">
              场上 {state.track.length} 张
            </span>
          </div>

          {/* Dedicated Vertical FreeCell Area (items-start guarantees top card #1 is NEVER clipped!) */}
          <div className="relative z-10 flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-1.5 sm:px-3 pt-3 pb-4">
            <SolitaireTrack
              track={state.track}
              theme={state.config.theme}
              pendingCollect={state.pendingCollect}
              collectStage={collectStage}
              impactKey={impactKey}
              registerCardEl={registerCardEl}
              nextSlotRef={nextSlotRef}
            />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
          <div className="animate-pop-in w-full max-w-md rounded-[2rem] bg-white text-slate-800 shadow-2xl border-4 border-amber-300 overflow-hidden text-center">
            <div className="bg-gradient-to-r from-amber-400 via-pink-400 to-rose-400 p-6 text-white">
              <div className="w-20 h-20 mx-auto mb-2 drop-shadow-lg">
                <CharacterAvatar id={winner.id} name={winner.name} className="w-20 h-20" />
              </div>
              <div className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-black/20 text-xs font-black mb-1">
                <Trophy className="w-3.5 h-3.5 text-yellow-200" />
                本局冠军
              </div>
              <h2 className="text-2xl font-black">{winner.name} 赢啦！</h2>
              <p className="text-sm text-white/95 mt-1 font-medium">{state.winReason}</p>
            </div>

            <div className="p-5 space-y-4">
              {rewardBanner && (
                <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3.5 space-y-2">
                  <div className="font-black text-amber-700 text-base">
                    ⭐ 获得 +{rewardBanner.earnedStars} 颗快乐星星！
                  </div>
                  {rewardBanner.newlyUnlocked.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-2 pt-1">
                      {rewardBanner.newlyUnlocked.map((badge) => (
                        <span
                          key={badge.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-amber-300 text-xs font-black text-amber-800 shadow-xs"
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
                      <span className="font-black flex items-center gap-2">
                        <span>{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '🏅'}</span>
                        <CharacterAvatar id={p.id} name={p.name} className="w-6 h-6" />
                        <span>{p.name}</span>
                      </span>
                      <span className="font-black text-slate-700">
                        {p.hand.length} 张 · 收 {p.totalCollected}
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
                  className="btn-3d py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black text-base border-b-4 border-rose-700 shadow-md cursor-pointer"
                >
                  再来一局 🚂
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowSetup(true);
                  }}
                  className="btn-3d py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-black text-base border-b-4 border-amber-300 cursor-pointer"
                >
                  换个设置 🎨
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
