import { describe, expect, it } from 'vitest';
import {
  createDeck,
  createInitialGameState,
  playTopCard,
  resolveCollect,
  type PlayingCardData,
  type TractorConfig,
  type TractorState,
} from './engine';

const baseConfig: TractorConfig = {
  theme: 'sakura',
  mode: 'ai',
  playerCount: 2,
  rulePreset: 'quick',
  includeJokers: false,
  playerName: '小丸子',
};

function makeCard(rank: number, suit: 'spades' | 'hearts' | 'clubs' | 'diamonds' = 'hearts', suffix = ''): PlayingCardData {
  const labels: Record<number, string> = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
  return {
    id: `${suit}-${rank}${suffix}`,
    suit,
    rank,
    rankLabel: labels[rank] ?? String(rank),
    isJoker: false,
  };
}

function makeJoker(kind: 'small' | 'big'): PlayingCardData {
  return {
    id: `joker-${kind}`,
    rank: kind === 'small' ? 14 : 15,
    rankLabel: kind === 'small' ? '小王' : '大王',
    isJoker: true,
    jokerKind: kind,
  };
}

describe('Tractor Card Game Engine', () => {
  it('creates a 52-card standard deck and a 54-card joker deck', () => {
    expect(createDeck(false)).toHaveLength(52);
    expect(createDeck(true)).toHaveLength(54);
  });

  it('deals cards evenly among 2, 3, and 4 players', () => {
    const s2 = createInitialGameState({ ...baseConfig, playerCount: 2 }, () => 0.5);
    expect(s2.players).toHaveLength(2);
    expect(s2.players[0].hand).toHaveLength(26);
    expect(s2.players[1].hand).toHaveLength(26);

    const s4 = createInitialGameState({ ...baseConfig, playerCount: 4 }, () => 0.5);
    expect(s4.players).toHaveLength(4);
    expect(s4.players.every((p) => p.hand.length === 13)).toBe(true);
  });

  it('collects matching rank card and all cards between them', () => {
    const initial = createInitialGameState(baseConfig, () => 0.2);
    const customState: TractorState = {
      ...initial,
      targetCardsToWin: null,
      track: [makeCard(3, 'spades'), makeCard(7, 'hearts'), makeCard(9, 'clubs')],
      players: [
        { ...initial.players[0], hand: [makeCard(7, 'diamonds'), makeCard(2, 'spades')] },
        { ...initial.players[1], hand: [makeCard(4, 'hearts'), makeCard(5, 'clubs')] },
      ],
      currentPlayerIndex: 0,
    };

    const afterPlay = playTopCard(customState, () => 0.1);
    expect(afterPlay.phase).toBe('resolving_collect');
    expect(afterPlay.pendingCollect).toEqual({
      playerId: 'p1',
      matchStartIndex: 1,
      collectedCount: 3, // 7♥, 9♣, 7♦
      reason: 'match',
      matchedRankLabel: '7',
    });

    const afterResolve = resolveCollect(afterPlay, () => 0.1);
    expect(afterResolve.phase).toBe('playing');
    expect(afterResolve.track).toHaveLength(1); // Only 3♠ remains
    expect(afterResolve.track[0].rank).toBe(3);
    expect(afterResolve.players[0].hand).toHaveLength(4); // 1 remaining + 3 collected
    expect(afterResolve.players[0].maxSingleHaul).toBe(3);
    expect(afterResolve.currentPlayerIndex).toBe(1);
  });

  it('allows Joker to sweep the entire non-empty track', () => {
    const initial = createInitialGameState({ ...baseConfig, includeJokers: true }, () => 0.3);
    const customState: TractorState = {
      ...initial,
      targetCardsToWin: null,
      track: [makeCard(2, 'spades'), makeCard(5, 'hearts')],
      players: [
        { ...initial.players[0], hand: [makeJoker('big'), makeCard(8, 'clubs')] },
        { ...initial.players[1], hand: [makeCard(4, 'hearts')] },
      ],
      currentPlayerIndex: 0,
    };

    const afterPlay = playTopCard(customState);
    expect(afterPlay.phase).toBe('resolving_collect');
    expect(afterPlay.pendingCollect?.reason).toBe('joker');
    expect(afterPlay.pendingCollect?.collectedCount).toBe(3);

    const afterResolve = resolveCollect(afterPlay);
    expect(afterResolve.track).toHaveLength(0);
    expect(afterResolve.players[0].hand).toHaveLength(4);
  });

  it('ends the game when only one player has cards left', () => {
    const initial = createInitialGameState(baseConfig, () => 0.4);
    const customState: TractorState = {
      ...initial,
      targetCardsToWin: null,
      track: [makeCard(10, 'spades')],
      players: [
        { ...initial.players[0], hand: [makeCard(4, 'hearts')] },
        { ...initial.players[1], hand: [makeCard(8, 'clubs'), makeCard(9, 'diamonds')] },
      ],
      currentPlayerIndex: 0,
    };

    const afterPlay = playTopCard(customState);
    expect(afterPlay.phase).toBe('finished');
    expect(afterPlay.winnerId).toBe(initial.players[1].id);
  });

  it('ends the game early in quick mode when a player reaches targetCardsToWin', () => {
    const initial = createInitialGameState(baseConfig, () => 0.4);
    const customState: TractorState = {
      ...initial,
      targetCardsToWin: 5,
      track: [makeCard(6, 'spades'), makeCard(2, 'hearts')],
      players: [
        {
          ...initial.players[0],
          hand: [makeCard(6, 'diamonds'), makeCard(3, 'clubs'), makeCard(4, 'hearts')],
        },
        { ...initial.players[1], hand: [makeCard(8, 'clubs'), makeCard(9, 'diamonds')] },
      ],
      currentPlayerIndex: 0,
    };

    const afterPlay = playTopCard(customState);
    const afterResolve = resolveCollect(afterPlay);
    // 2 remaining + 3 collected = 5 >= targetCardsToWin(5)
    expect(afterResolve.phase).toBe('finished');
    expect(afterResolve.winnerId).toBe('p1');
  });
});
