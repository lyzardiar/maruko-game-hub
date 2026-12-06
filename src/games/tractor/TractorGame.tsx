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
import { FlyingCardLayer, type FlyingCardSpec } from './FlyingCardLayer';
import { PlayingCard } from './PlayingCard';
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
  // Default: 4 players, 2 boxes of cards!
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

  // DOM element anchors for real spatial card flight!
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

    // Spatial card launch from exact actor seat -> FreeCell active slot
    const fromEl = playerSeatRefs.current[actor.id];
    const toEl = nextSlotRef.current;
    if (fromEl && toEl) {
      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();
      const startX = fromRect.left + fromRect.width / 2 - 40;
      const startY = fromRect.top + fromRect.height / 2 - 56;
      const targetX = toRect.left + toRect.width / 2 - 40;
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
        rotateDeg: actor.id === 'p1' ? 6 : -6,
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
  // 1) Highlight matched vertical slice + Collector Spotlight Banner (0..780ms)
  // 2) Staggered real flying cards from each matched card's rect -> Collector's exact seat rect (780..1460ms)
  // 3) Targeted confetti burst AT collector's seat + deck bounce + "+N 张！" popup + state resolve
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
        : window.innerWidth / 2;
      const targetCenterY = targetRect
        ? targetRect.top + targetRect.height / 2
        : collectInfo.playerId === 'p1'
          ? window.innerHeight - 80
          : 90;

      const fxBatchId = ++fxSeqRef.current;
      // Cap staggered delay so huge hauls still fly swiftly and crisply
      const stepDelay = matchedCards.length > 8 ? 30 : 50;

      const specs: FlyingCardSpec[] = matchedCards.map((card, idx) => {
        const srcRect = cardElRefs.current[card.id]?.getBoundingClientRect();
        const startX = srcRect ? srcRect.left : window.innerWidth / 2 - 40;
        const startY = srcRect ? srcRect.top : window.innerHeight / 2 - 56;
        const srcW = srcRect ? srcRect.width : 80;
        const srcH = srcRect ? srcRect.height : 112;

        return {
          key: `collect-${fxBatchId}-${card.id}`,
          card,
          startX,
          startY,
          dx: targetCenterX - (startX + srcW / 2),
          dy: targetCenterY - (startY + srcH / 2),
          delayMs: idx * stepDelay,
          durationMs: 520,
          endScale: 0.36,
          rotateDeg: (idx % 2 === 0 ? 1 : -1) * (10 + (idx % 4) * 5),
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
        : 0.5;
      const originY = targetRect
        ? Math.max(0.08, Math.min(0.92, (targetRect.top + targetRect.height / 2) / window.innerHeight))
        : 0.5;

      // Confetti bursts directly on the winning player's avatar/deck!
      void confetti({
        particleCount: collectInfo.collectedCount >= 6 ? 55 : 32,
        spread: 68,
        startVelocity: 26,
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
    }, 880);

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
    <div className={`relative min-h-screen ${themeCfg.tableBgClass} text-white flex flex-col overflow-hidden`}>
      {/* Dynamic Theme Ambient Backdrop */}
      <ThemeBackdrop theme={state.config.theme} />

      {/* Real Coordinate-Based Flying Cards Layer (Play + Targeted Collect!) */}
      <FlyingCardLayer
        items={[...playFlyingCards, ...collectFlyingCards]}
        theme={state.config.theme}
      />

      {/* Top Glass Header */}
      <header className="relative z-20 px-3 sm:px-5 py-2.5 bg-black/25 backdrop-blur-md border-b border-white/20">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onExit();
              }}
              className="btn-3d inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 font-black text-xs sm:text-sm border border-white/25 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              大厅
            </button>

            <div className={`px-3 py-1 rounded-xl border text-xs font-black ${themeCfg.headerPillClass}`}>
              🃏 {state.config.deckCount} 盒 · 第 {state.turnCount}/{state.maxTurns} 回合
              {state.targetCardsToWin ? ` · 满 ${state.targetCardsToWin} 张夺冠` : ''}
            </div>
          </div>

          {/* Live Theme Switcher */}
          <div className="flex items-center gap-1 bg-black/25 p-1 rounded-2xl border border-white/20">
            {THEME_LIST.map((t) => {
              const active = state.config.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSwitchThemeLive(t.id)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-black cursor-pointer transition ${
                    active ? 'bg-white text-slate-900 shadow-sm' : 'text-white/85 hover:text-white'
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
              className="btn-3d p-2 rounded-xl bg-white/20 hover:bg-white/30 border border-white/20 cursor-pointer"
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
              className="btn-3d p-2 rounded-xl bg-white/20 hover:bg-white/30 border border-white/20 cursor-pointer"
              title="切换人数、盒数与主题"
              aria-label="切换人数、盒数与主题"
            >
              <Settings2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              className="btn-3d p-2 rounded-xl bg-white/20 hover:bg-white/30 border border-white/20 cursor-pointer"
              title={soundEnabled ? '关闭音效' : '开启音效'}
              aria-label={soundEnabled ? '关闭音效' : '开启音效'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-70" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Arena */}
      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-3 sm:px-5 py-3 flex flex-col justify-between gap-3">
        {/* Opponents Row */}
        <section
          className={`grid gap-2.5 sm:gap-3 ${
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
                className={`relative rounded-3xl p-2.5 sm:p-3.5 border-2 transition backdrop-blur-md ${
                  isCollecting
                    ? 'bg-amber-400/50 border-yellow-200 shadow-[0_0_32px_rgba(253,224,71,0.8)] scale-[1.04] z-20'
                    : isActive
                      ? 'bg-white/25 border-yellow-300 shadow-xl'
                      : opp.eliminated
                        ? 'bg-black/30 border-white/10 opacity-55'
                        : 'bg-black/25 border-white/20'
                }`}
              >
                {/* Collector active pill */}
                {isCollecting && (
                  <div className="animate-stamp-pop absolute -bottom-3 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-yellow-300 text-slate-950 text-[11px] font-black shadow-lg border-2 border-white">
                    🧲 正在收牌 +{state.pendingCollect?.collectedCount}！
                  </div>
                )}

                {/* Floating +N Haul Popup */}
                {showHaul && haulPopup && (
                  <div className="animate-haul-pop pointer-events-none absolute -bottom-2 right-3 z-30 px-3 py-1 rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 text-slate-950 font-black text-base shadow-xl border-2 border-white">
                    +{haulPopup.count} 张！🎉
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white/25 border border-white/30 flex items-center justify-center text-xl sm:text-2xl shrink-0 shadow-sm ${
                        isBumped ? 'animate-deck-bump' : ''
                      }`}
                    >
                      {opp.avatarEmoji}
                    </div>
                    <div className="min-w-0">
                      <div className="font-black text-xs sm:text-base truncate flex items-center gap-1">
                        <span className="truncate">{opp.name}</span>
                        {isActive && (
                          <span className="hidden sm:inline px-2 py-0.5 rounded-full bg-yellow-300 text-slate-950 text-[10px] font-black shadow-xs shrink-0">
                            出牌
                          </span>
                        )}
                        {opp.eliminated && (
                          <span className="px-1.5 py-0.5 rounded-full bg-slate-900/70 text-white text-[10px] shrink-0">
                            出完
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] sm:text-xs text-white/90 truncate">{opp.lastLine}</div>
                    </div>
                  </div>

                  <div className={`text-right shrink-0 ${isBumped ? 'animate-deck-bump' : ''}`}>
                    <div className="text-lg sm:text-2xl font-black leading-none text-amber-200">
                      {opp.hand.length}
                    </div>
                    <div className="text-[10px] font-bold text-white/80">张</div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-2 h-1.5 sm:h-2 rounded-full bg-black/30 overflow-hidden border border-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-100 transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Local 2P Play Button for Player 2 */}
                {state.config.mode === 'local2p' && idx === 0 && (
                  <button
                    type="button"
                    disabled={!isP2Turn}
                    onClick={triggerPlayCard}
                    className={`btn-3d mt-2.5 w-full py-2.5 rounded-2xl font-black text-sm border-b-4 ${
                      isP2Turn
                        ? `${themeCfg.primaryBtnClass} border-amber-700/50 shadow-lg cursor-pointer`
                        : 'bg-white/15 border-transparent text-white/50 cursor-not-allowed'
                    }`}
                  >
                    {isP2Turn ? `👆 ${opp.name} 点这里出牌！` : '等待 1 号玩家出牌...'}
                  </button>
                )}
              </div>
            );
          })}
        </section>

        {/* Center FreeCell Vertical Cascade Arena */}
        <section
          className={`relative rounded-[2rem] border-2 ${themeCfg.trackBgClass} backdrop-blur-xs p-3 sm:p-5 flex flex-col justify-between min-h-[280px] sm:min-h-[340px] shadow-[inset_0_4px_24px_rgba(0,0,0,0.28)]`}
        >
          {/* Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-black/30 border border-white/15 text-xs sm:text-sm font-black text-amber-100 shadow-xs">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{state.lastEventMessage}</span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-white/15 text-xs font-black text-white">
              桌面接龙：{state.track.length} 张
            </span>
          </div>

          {/* Dramatic Collector Spotlight Banner showing WHO took the cards! */}
          {state.phase === 'resolving_collect' && state.pendingCollect && collector && (
            <div className="pointer-events-none sticky top-2 z-30 flex justify-center px-3 mb-2">
              <div className="animate-stamp-pop px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-slate-950 font-black text-sm sm:text-lg shadow-[0_12px_30px_rgba(0,0,0,0.4)] border-4 border-white flex items-center gap-2">
                <span className="text-xl sm:text-2xl">{collector.avatarEmoji}</span>
                <span>
                  {collector.name}{' '}
                  {state.pendingCollect.reason === 'joker'
                    ? `打出${state.pendingCollect.matchedRankLabel}通吃`
                    : `匹配「${state.pendingCollect.matchedRankLabel}」`}
                  ，收走 {state.pendingCollect.collectedCount} 张牌！
                </span>
              </div>
            </div>
          )}

          {/* FreeCell Vertical Overlapping Columns */}
          <div className="flex-1 flex items-start justify-center overflow-x-auto">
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

        {/* Bottom Human Player Dock */}
        <section
          ref={(el) => {
            playerSeatRefs.current[humanPlayer.id] = el;
          }}
          className={`relative rounded-[2rem] p-3.5 sm:p-4 border-2 transition backdrop-blur-md ${
            state.pendingCollect?.playerId === humanPlayer.id
              ? 'bg-amber-400/50 border-yellow-200 shadow-[0_0_36px_rgba(253,224,71,0.75)]'
              : isP1Turn
                ? 'bg-white/25 border-yellow-300 shadow-2xl'
                : 'bg-black/25 border-white/20'
          }`}
        >
          {/* Collector active pill for Human Player */}
          {state.pendingCollect?.playerId === humanPlayer.id && (
            <div className="animate-stamp-pop absolute -top-4 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap px-3.5 py-1 rounded-full bg-yellow-300 text-slate-950 text-xs font-black shadow-lg border-2 border-white">
              🧲 {humanPlayer.name} 正在收走 +{state.pendingCollect.collectedCount} 张牌！
            </div>
          )}

          {/* Floating +N Haul Popup for Human Player */}
          {haulPopup?.playerId === humanPlayer.id && (
            <div className="animate-haul-pop pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 text-slate-950 font-black text-lg shadow-2xl border-2 border-white">
              +{haulPopup.count} 张收入囊中！🎉
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3.5">
            {/* Player Info + Tactile 3D Card Deck */}
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <button
                type="button"
                disabled={!isP1Turn}
                onClick={triggerPlayCard}
                className={`relative shrink-0 transition ${
                  bumpedPlayerId === humanPlayer.id ? 'animate-deck-bump' : ''
                } ${
                  isP1Turn
                    ? 'cursor-pointer hover:-translate-y-2 active:scale-95'
                    : 'cursor-default opacity-85'
                }`}
                aria-label="点击牌堆出牌"
              >
                {humanPlayer.hand.length > 6 && (
                  <div className="absolute top-2 left-2 w-16 h-23 sm:w-18 sm:h-26 rounded-xl bg-black/45" />
                )}
                {humanPlayer.hand.length > 2 && (
                  <div className="absolute top-1 left-1 w-16 h-23 sm:w-18 sm:h-26 rounded-xl bg-black/30" />
                )}
                <PlayingCard faceDown theme={state.config.theme} size="xs" />
                <span className="absolute -bottom-2 -right-2 px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-950 font-black text-xs shadow-lg border-2 border-white">
                  {humanPlayer.hand.length}张
                </span>
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-2xl">{humanPlayer.avatarEmoji}</span>
                  <span className="text-lg sm:text-xl font-black">{humanPlayer.name}</span>
                  {isP1Turn && (
                    <span className="px-2.5 py-0.5 rounded-full bg-yellow-300 text-slate-950 text-xs font-black animate-bounce shadow-sm">
                      轮到你啦！
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-white/90 mt-0.5 font-medium">
                  {humanPlayer.lastLine}
                </p>
                <div className="mt-2 h-2.5 w-full max-w-xs rounded-full bg-black/30 overflow-hidden border border-white/15">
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

            {/* Big 3D Play Action Button */}
            <div className="w-full sm:w-auto flex items-center gap-2.5">
              <button
                type="button"
                disabled={!isP1Turn}
                onClick={triggerPlayCard}
                className={`btn-3d flex-1 sm:flex-none px-7 py-4 rounded-2xl font-black text-lg border-b-[5px] shadow-xl ${
                  isP1Turn
                    ? `${themeCfg.primaryBtnClass} border-amber-700/60 cursor-pointer`
                    : 'bg-white/15 border-transparent text-white/60 cursor-not-allowed'
                }`}
              >
                {state.phase === 'resolving_collect' && collector
                  ? collectStage === 'flying'
                    ? `🚀 飞入 ${collector.name} 牌堆...`
                    : `✨ ${collector.name} 收牌中...`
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
                className="btn-3d p-4 rounded-2xl bg-white/20 hover:bg-white/30 text-white border border-white/25 border-b-4 cursor-pointer"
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
          <div className="animate-pop-in w-full max-w-md rounded-[2rem] bg-white text-slate-800 shadow-2xl border-4 border-amber-300 overflow-hidden text-center">
            <div className="bg-gradient-to-r from-amber-400 via-pink-400 to-rose-400 p-6 text-white">
              <div className="w-18 h-18 mx-auto rounded-3xl bg-white/25 border-2 border-white/50 flex items-center justify-center text-4xl mb-2 shadow-inner">
                {winner.avatarEmoji}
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
                      className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-100 text-sm"
                    >
                      <span className="font-black">
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '🏅'} {p.avatarEmoji} {p.name}
                      </span>
                      <span className="font-black text-slate-700">
                        手牌 {p.hand.length} 张 · 收 {p.totalCollected} 张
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
