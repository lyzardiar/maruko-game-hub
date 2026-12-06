import type { CardThemeId } from '../../core/types';
import { CARD_THEMES, type Suit } from '../../themes/cardThemes';

export type GameMode = 'ai' | 'local2p';
export type RulePreset = 'quick' | 'classic';
export type PlayStyle = 'normal' | 'pick3';
export type AiDifficulty = 'easy' | 'normal' | 'smart';

export interface PlayingCardData {
  id: string;
  deckIndex: number;
  suit?: Suit;
  /** 1=A, 2..10, 11=J, 12=Q, 13=K, 14=Small Joker, 15=Big Joker */
  rank: number;
  rankLabel: string;
  isJoker: boolean;
  jokerKind?: 'small' | 'big';
}

export interface TractorPlayer {
  id: string;
  name: string;
  avatarEmoji: string;
  isAi: boolean;
  hand: PlayingCardData[];
  eliminated: boolean;
  totalCollected: number;
  maxSingleHaul: number;
  lastLine: string;
}

export interface PendingCollect {
  playerId: string;
  matchStartIndex: number;
  collectedCount: number;
  reason: 'match' | 'joker';
  matchedRankLabel: string;
}

export interface CardHaulPreview {
  canCollect: boolean;
  count: number;
  matchStartIndex: number;
  reason: 'match' | 'joker' | null;
}

export interface TractorConfig {
  theme: CardThemeId;
  mode: GameMode;
  playStyle: PlayStyle;
  aiDifficulty: AiDifficulty;
  playerCount: 2 | 3 | 4;
  deckCount: number; // 1 ~ 4 boxes of cards, default 2
  rulePreset: RulePreset;
  includeJokers: boolean;
  playerName: string;
  secondPlayerName?: string;
}

export interface TractorState {
  config: TractorConfig;
  players: TractorPlayer[];
  track: PlayingCardData[];
  currentPlayerIndex: number;
  turnCount: number;
  maxTurns: number;
  targetCardsToWin: number | null;
  phase: 'playing' | 'resolving_collect' | 'finished';
  pendingCollect: PendingCollect | null;
  lastPlayedById: string | null;
  lastEventMessage: string;
  winnerId: string | null;
  winReason: string | null;
}

const SUITS: Suit[] = ['spades', 'hearts', 'clubs', 'diamonds'];
const RANKS: Array<{ rank: number; label: string }> = [
  { rank: 1, label: 'A' },
  { rank: 2, label: '2' },
  { rank: 3, label: '3' },
  { rank: 4, label: '4' },
  { rank: 5, label: '5' },
  { rank: 6, label: '6' },
  { rank: 7, label: '7' },
  { rank: 8, label: '8' },
  { rank: 9, label: '9' },
  { rank: 10, label: '10' },
  { rank: 11, label: 'J' },
  { rank: 12, label: 'Q' },
  { rank: 13, label: 'K' },
];

export const MIN_DECK_COUNT = 1;
export const MAX_DECK_COUNT = 4;

export function clampDeckCount(count: number): number {
  return Math.max(MIN_DECK_COUNT, Math.min(MAX_DECK_COUNT, Math.round(count)));
}

export function createDeck(includeJokers: boolean, deckCount = 1): PlayingCardData[] {
  const safeDecks = clampDeckCount(deckCount);
  const deck: PlayingCardData[] = [];
  for (let d = 1; d <= safeDecks; d += 1) {
    for (const suit of SUITS) {
      for (const r of RANKS) {
        deck.push({
          id: `d${d}-${suit}-${r.rank}`,
          deckIndex: d,
          suit,
          rank: r.rank,
          rankLabel: r.label,
          isJoker: false,
        });
      }
    }
    if (includeJokers) {
      deck.push({
        id: `d${d}-joker-small`,
        deckIndex: d,
        rank: 14,
        rankLabel: '小王',
        isJoker: true,
        jokerKind: 'small',
      });
      deck.push({
        id: `d${d}-joker-big`,
        deckIndex: d,
        rank: 15,
        rankLabel: '大王',
        isJoker: true,
        jokerKind: 'big',
      });
    }
  }
  return deck;
}

export function shuffleDeck<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getQuickTargetCards(
  playerCount: 2 | 3 | 4,
  deckCount: number,
  includeJokers: boolean
): number {
  const cardsPerDeck = includeJokers ? 54 : 52;
  const totalCards = cardsPerDeck * clampDeckCount(deckCount);
  const startingPerPlayer = Math.floor(totalCards / playerCount);
  const ratio = playerCount === 2 ? 0.68 : playerCount === 3 ? 0.52 : 0.44;
  return Math.max(startingPerPlayer + 8, Math.round(totalCards * ratio));
}

export function getVisibleChoices(player: TractorPlayer, playStyle: PlayStyle): PlayingCardData[] {
  if (playStyle === 'pick3') {
    return player.hand.slice(0, 3);
  }
  return player.hand.slice(0, 1);
}

/**
 * Predicts whether playing `card` onto `track` will trigger a collect and how many cards it wins.
 */
export function previewCardHaul(track: PlayingCardData[], card: PlayingCardData): CardHaulPreview {
  if (card.isJoker) {
    if (track.length >= 1) {
      return {
        canCollect: true,
        count: track.length + 1,
        matchStartIndex: 0,
        reason: 'joker',
      };
    }
    return { canCollect: false, count: 0, matchStartIndex: -1, reason: null };
  }

  for (let i = 0; i < track.length; i += 1) {
    if (!track[i].isJoker && track[i].rank === card.rank) {
      return {
        canCollect: true,
        count: track.length - i + 1,
        matchStartIndex: i,
        reason: 'match',
      };
    }
  }

  return { canCollect: false, count: 0, matchStartIndex: -1, reason: null };
}

/**
 * Selects which card index (0..2) an AI player will play based on playStyle & aiDifficulty.
 */
export function chooseAiCardIndex(
  state: TractorState,
  rng: () => number = Math.random
): number {
  const player = state.players[state.currentPlayerIndex];
  if (!player || player.hand.length <= 1 || state.config.playStyle === 'normal') {
    return 0;
  }

  const choices = getVisibleChoices(player, state.config.playStyle);
  const evaluated = choices.map((card, index) => ({
    index,
    card,
    preview: previewCardHaul(state.track, card),
  }));

  const difficulty = state.config.aiDifficulty;

  // Easy AI ("小迷糊"): plays randomly ~65% of the time and misses optimal hauls so kids win often!
  if (difficulty === 'easy') {
    if (rng() < 0.65) {
      return Math.floor(rng() * choices.length);
    }
    const matching = evaluated.filter((e) => e.preview.canCollect);
    if (matching.length > 0) {
      return matching[Math.floor(rng() * matching.length)].index;
    }
    return Math.floor(rng() * choices.length);
  }

  // Normal AI ("机灵鬼"): notices matches ~80% of the time, holds Joker until >= 4 cards on board.
  if (difficulty === 'normal') {
    const goodMatches = evaluated.filter(
      (e) =>
        e.preview.canCollect &&
        (e.preview.reason === 'match' || (e.preview.reason === 'joker' && state.track.length >= 4))
    );
    if (goodMatches.length > 0 && rng() < 0.8) {
      // Pick randomly among good matches (not always optimal)
      return goodMatches[Math.floor(rng() * goodMatches.length)].index;
    }
    const nonJokers = evaluated.filter((e) => !e.card.isJoker);
    if (nonJokers.length > 0) {
      return nonJokers[Math.floor(rng() * nonJokers.length)].index;
    }
    return 0;
  }

  // Smart AI ("小大师"): always takes the highest-yield match; saves Jokers for >= 6 cards (or emergency)!
  const regularMatches = evaluated
    .filter((e) => e.preview.canCollect && e.preview.reason === 'match')
    .sort((a, b) => b.preview.count - a.preview.count);

  const jokerMatches = evaluated.filter(
    (e) => e.preview.canCollect && e.preview.reason === 'joker'
  );

  // Use Joker if board has >= 6 cards (huge sweep) or if AI is low on cards (<= 4) to survive
  if (jokerMatches.length > 0 && (state.track.length >= 6 || player.hand.length <= 4)) {
    const bestNormalCount = regularMatches[0]?.preview.count ?? 0;
    if (jokerMatches[0].preview.count > bestNormalCount) {
      return jokerMatches[0].index;
    }
  }

  if (regularMatches.length > 0) {
    return regularMatches[0].index;
  }

  // No match available: keep Jokers in hand and play a regular card
  const nonJokers = evaluated.filter((e) => !e.card.isJoker);
  if (nonJokers.length > 0) {
    return nonJokers[0].index;
  }
  return 0;
}

export function createInitialGameState(
  config: TractorConfig,
  rng: () => number = Math.random
): TractorState {
  const effectivePlayerCount: 2 | 3 | 4 = config.mode === 'local2p' ? 2 : config.playerCount;
  const safeDeckCount = clampDeckCount(config.deckCount || 2);
  const themeCfg = CARD_THEMES[config.theme];

  const players: TractorPlayer[] = [];
  players.push({
    id: 'p1',
    name: config.playerName || '小丸子',
    avatarEmoji: config.theme === 'sakura' ? '🌸' : config.theme === 'pokemon' ? '🧢' : '👑',
    isAi: false,
    hand: [],
    eliminated: false,
    totalCollected: 0,
    maxSingleHaul: 0,
    lastLine: '准备出发啦！',
  });

  if (config.mode === 'local2p') {
    players.push({
      id: 'p2',
      name: config.secondPlayerName || '爸爸/妈妈',
      avatarEmoji: '🌟',
      isAi: false,
      hand: [],
      eliminated: false,
      totalCollected: 0,
      maxSingleHaul: 0,
      lastLine: '一起玩小火车吧！',
    });
  } else {
    for (let i = 0; i < effectivePlayerCount - 1; i += 1) {
      const char = themeCfg.aiCharacters[i % themeCfg.aiCharacters.length];
      players.push({
        id: `ai-${i + 1}`,
        name: char.name,
        avatarEmoji: char.avatarEmoji,
        isAi: true,
        hand: [],
        eliminated: false,
        totalCollected: 0,
        maxSingleHaul: 0,
        lastLine: '请多多指教！',
      });
    }
  }

  const deck = shuffleDeck(createDeck(config.includeJokers, safeDeckCount), rng);
  deck.forEach((card, index) => {
    players[index % players.length].hand.push(card);
  });

  const isQuick = config.rulePreset === 'quick';
  const maxTurns = isQuick ? 60 + safeDeckCount * 15 : 400 + safeDeckCount * 150;
  const styleLabel = config.playStyle === 'pick3' ? '三选一策略' : '正常盲翻';

  return {
    config: { ...config, playerCount: effectivePlayerCount, deckCount: safeDeckCount },
    players,
    track: [],
    currentPlayerIndex: 0,
    turnCount: 0,
    maxTurns,
    targetCardsToWin: isQuick
      ? getQuickTargetCards(effectivePlayerCount, safeDeckCount, config.includeJokers)
      : null,
    phase: 'playing',
    pendingCollect: null,
    lastPlayedById: null,
    lastEventMessage: `${styleLabel} · ${safeDeckCount} 盒牌就绪！轮到 ${players[0].name} 先出牌`,
    winnerId: null,
    winReason: null,
  };
}

function findNextActivePlayerIndex(players: TractorPlayer[], fromIndex: number): number {
  const count = players.length;
  for (let offset = 1; offset <= count; offset += 1) {
    const idx = (fromIndex + offset) % count;
    if (!players[idx].eliminated && players[idx].hand.length > 0) {
      return idx;
    }
  }
  return fromIndex;
}

function pickLeader(players: TractorPlayer[]): TractorPlayer {
  return [...players].sort((a, b) => {
    if (b.hand.length !== a.hand.length) return b.hand.length - a.hand.length;
    return b.totalCollected - a.totalCollected;
  })[0];
}

function evaluateGameEnd(state: TractorState): TractorState {
  const updatedPlayers = state.players.map((p) => ({
    ...p,
    eliminated: p.hand.length === 0,
  }));

  const alivePlayers = updatedPlayers.filter((p) => !p.eliminated);

  if (state.targetCardsToWin !== null) {
    const targetWinner = updatedPlayers.find((p) => p.hand.length >= state.targetCardsToWin!);
    if (targetWinner) {
      return {
        ...state,
        players: updatedPlayers,
        phase: 'finished',
        winnerId: targetWinner.id,
        winReason: `${targetWinner.name} 率先集齐 ${targetWinner.hand.length} 张牌，赢得冠军！`,
        lastEventMessage: `🎉 ${targetWinner.name} 率先达成目标获胜！`,
      };
    }
  }

  if (alivePlayers.length === 1) {
    const champ = alivePlayers[0];
    return {
      ...state,
      players: updatedPlayers,
      phase: 'finished',
      winnerId: champ.id,
      winReason: `${champ.name} 笑到了最后，手握 ${champ.hand.length} 张牌获胜！`,
      lastEventMessage: `🎉 其他小伙伴的牌都出完啦，${champ.name} 获胜！`,
    };
  }

  if (alivePlayers.length === 0) {
    const champ = pickLeader(updatedPlayers);
    return {
      ...state,
      players: updatedPlayers,
      phase: 'finished',
      winnerId: champ.id,
      winReason: `所有手牌已出完，${champ.name} 累计收牌最多获胜！`,
      lastEventMessage: `🎉 对局结束，${champ.name} 获胜！`,
    };
  }

  if (state.turnCount >= state.maxTurns) {
    const champ = pickLeader(updatedPlayers);
    return {
      ...state,
      players: updatedPlayers,
      phase: 'finished',
      winnerId: champ.id,
      winReason: `已满 ${state.maxTurns} 回合，${champ.name} 拥有最多纸牌（${champ.hand.length} 张）获胜！`,
      lastEventMessage: `⏰ 时间到！${champ.name} 牌数最多赢得比赛！`,
    };
  }

  const nextIndex = findNextActivePlayerIndex(updatedPlayers, state.currentPlayerIndex);
  return {
    ...state,
    players: updatedPlayers,
    currentPlayerIndex: nextIndex,
    phase: 'playing',
  };
}

export function playCardAt(
  state: TractorState,
  cardIndex = 0,
  rng: () => number = Math.random
): TractorState {
  if (state.phase !== 'playing') return state;

  const currentPlayer = state.players[state.currentPlayerIndex];
  if (!currentPlayer || currentPlayer.hand.length === 0) {
    return evaluateGameEnd(state);
  }

  const maxAllowed = state.config.playStyle === 'pick3' ? Math.min(2, currentPlayer.hand.length - 1) : 0;
  const safeIndex = Math.max(0, Math.min(maxAllowed, cardIndex));
  const playedCard = currentPlayer.hand[safeIndex];
  const remainingHand = [
    ...currentPlayer.hand.slice(0, safeIndex),
    ...currentPlayer.hand.slice(safeIndex + 1),
  ];

  const newTrack = [...state.track, playedCard];
  const nextTurnCount = state.turnCount + 1;

  const themeCfg = CARD_THEMES[state.config.theme];
  let speechLine = currentPlayer.lastLine;
  if (currentPlayer.isAi) {
    const char = themeCfg.aiCharacters.find((c) => c.name === currentPlayer.name);
    if (char && char.playLines.length > 0) {
      speechLine = char.playLines[Math.floor(rng() * char.playLines.length)];
    }
  } else {
    speechLine = `打出了 ${playedCard.rankLabel}！`;
  }

  const playersAfterPlay = state.players.map((p, idx) =>
    idx === state.currentPlayerIndex
      ? { ...p, hand: remainingHand, lastLine: speechLine }
      : p
  );

  // Check Joker magic sweep
  if (playedCard.isJoker && newTrack.length > 1) {
    return {
      ...state,
      players: playersAfterPlay,
      track: newTrack,
      turnCount: nextTurnCount,
      phase: 'resolving_collect',
      lastPlayedById: currentPlayer.id,
      pendingCollect: {
        playerId: currentPlayer.id,
        matchStartIndex: 0,
        collectedCount: newTrack.length,
        reason: 'joker',
        matchedRankLabel: playedCard.rankLabel,
      },
      lastEventMessage: `✨ ${currentPlayer.name} 打出${playedCard.rankLabel}！收走全部 ${newTrack.length} 张牌！`,
    };
  }

  // Check normal rank match in earlier track cards
  let matchIndex = -1;
  if (!playedCard.isJoker) {
    for (let i = 0; i < newTrack.length - 1; i += 1) {
      if (!newTrack[i].isJoker && newTrack[i].rank === playedCard.rank) {
        matchIndex = i;
        break;
      }
    }
  }

  if (matchIndex !== -1) {
    const count = newTrack.length - matchIndex;
    return {
      ...state,
      players: playersAfterPlay,
      track: newTrack,
      turnCount: nextTurnCount,
      phase: 'resolving_collect',
      lastPlayedById: currentPlayer.id,
      pendingCollect: {
        playerId: currentPlayer.id,
        matchStartIndex: matchIndex,
        collectedCount: count,
        reason: 'match',
        matchedRankLabel: playedCard.rankLabel,
      },
      lastEventMessage: `🚂 ${currentPlayer.name} 匹配到「${playedCard.rankLabel}」，收走 ${count} 张牌！`,
    };
  }

  const intermediate: TractorState = {
    ...state,
    players: playersAfterPlay,
    track: newTrack,
    turnCount: nextTurnCount,
    lastPlayedById: currentPlayer.id,
    pendingCollect: null,
    lastEventMessage: `${currentPlayer.name} 打出了 ${playedCard.rankLabel}`,
  };

  return evaluateGameEnd(intermediate);
}

export function playTopCard(
  state: TractorState,
  rng: () => number = Math.random
): TractorState {
  return playCardAt(state, 0, rng);
}

export function resolveCollect(
  state: TractorState,
  rng: () => number = Math.random
): TractorState {
  if (state.phase !== 'resolving_collect' || !state.pendingCollect) {
    return state;
  }

  const { playerId, matchStartIndex, reason } = state.pendingCollect;
  const collectedCards = state.track.slice(matchStartIndex);
  const remainingTrack = state.track.slice(0, matchStartIndex);
  const themeCfg = CARD_THEMES[state.config.theme];

  const updatedPlayers = state.players.map((p) => {
    if (p.id !== playerId) return p;

    let collectLine = `收走了 ${collectedCards.length} 张牌！`;
    if (p.isAi) {
      const char = themeCfg.aiCharacters.find((c) => c.name === p.name);
      if (char && char.collectLines.length > 0) {
        collectLine = char.collectLines[Math.floor(rng() * char.collectLines.length)];
      }
    }

    return {
      ...p,
      hand: [...p.hand, ...collectedCards],
      eliminated: false,
      totalCollected: p.totalCollected + collectedCards.length,
      maxSingleHaul: Math.max(p.maxSingleHaul, collectedCards.length),
      lastLine: collectLine,
    };
  });

  const collector = updatedPlayers.find((p) => p.id === playerId);
  const callout = reason === 'joker' ? themeCfg.jokerCallout : themeCfg.collectCallout;

  const afterCollect: TractorState = {
    ...state,
    players: updatedPlayers,
    track: remainingTrack,
    pendingCollect: null,
    lastEventMessage: `${callout}（${collector?.name ?? ''} +${collectedCards.length} 张）`,
  };

  return evaluateGameEnd(afterCollect);
}
