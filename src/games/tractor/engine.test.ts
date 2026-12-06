import { describe, expect, it } from 'vitest';
import {
  chooseAiCardIndex,
  createDeck,
  createInitialGameState,
  playCardAt,
  playTopCard,
  previewCardHaul,
  resolveCollect,
  type PlayingCardData,
  type TractorConfig,
  type TractorState,
} from './engine';

const baseConfig: TractorConfig = {
  theme: 'sakura',
  mode: 'ai',
  playStyle: 'pick3',
  aiDifficulty: 'easy',
  playerCount: 4,
  deckCount: 2,
  rulePreset: 'quick',
  includeJokers: false,
  playerName: '小丸子',
};

function makeCard(
  rank: number,
  suit: 'spades' | 'hearts' | 'clubs' | 'diamonds' = 'hearts',
  deckIndex = 1
): PlayingCardData {
  const labels: Record<number, string> = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
  return {
    id: `d${deckIndex}-${suit}-${rank}`,
    deckIndex,
    suit,
    rank,
    rankLabel: labels[rank] ?? String(rank),
    isJoker: false,
  };
}

function makeJoker(kind: 'small' | 'big', deckIndex = 1): PlayingCardData {
  return {
    id: `d${deckIndex}-joker-${kind}`,
    deckIndex,
    rank: kind === 'small' ? 14 : 15,
    rankLabel: kind === 'small' ? '小王' : '大王',
    isJoker: true,
    jokerKind: kind,
  };
}

describe('Tractor Card Game Engine', () => {
  it('creates multi-deck packs with globally unique card IDs', () => {
    expect(createDeck(false, 1)).toHaveLength(52);
    expect(createDeck(true, 1)).toHaveLength(54);

    const twoDecks = createDeck(false, 2);
    expect(twoDecks).toHaveLength(104);
    expect(new Set(twoDecks.map((c) => c.id)).size).toBe(104);

    const twoJokerDecks = createDeck(true, 2);
    expect(twoJokerDecks).toHaveLength(108);
    expect(new Set(twoJokerDecks.map((c) => c.id)).size).toBe(108);
  });

  it('deals 2 decks evenly among 4 default players (26 cards each)', () => {
    const s4 = createInitialGameState({ ...baseConfig, playerCount: 4, deckCount: 2 }, () => 0.5);
    expect(s4.players).toHaveLength(4);
    expect(s4.players.every((p) => p.hand.length === 26)).toBe(true);
  });

  it('collects matching rank card and all cards between them when playing chosen card in pick3 mode', () => {
    const initial = createInitialGameState({ ...baseConfig, playerCount: 2, deckCount: 1 }, () => 0.2);
    const customState: TractorState = {
      ...initial,
      targetCardsToWin: null,
      track: [makeCard(3, 'spades'), makeCard(7, 'hearts'), makeCard(9, 'clubs')],
      players: [
        {
          ...initial.players[0],
          hand: [makeCard(2, 'spades'), makeCard(7, 'diamonds'), makeCard(5, 'hearts')],
        },
        { ...initial.players[1], hand: [makeCard(4, 'hearts'), makeCard(5, 'clubs')] },
      ],
      currentPlayerIndex: 0,
    };

    // Player picks index 1 (7♦) out of the 3 visible cards
    const afterPlay = playCardAt(customState, 1, () => 0.1);
    expect(afterPlay.phase).toBe('resolving_collect');
    expect(afterPlay.pendingCollect?.collectedCount).toBe(3);

    const afterResolve = resolveCollect(afterPlay, () => 0.1);
    expect(afterResolve.track).toHaveLength(1);
    expect(afterResolve.players[0].hand).toHaveLength(5); // 2 remaining + 3 collected
  });

  it('restricts card selection to top card (index 0) in normal mode', () => {
    const initial = createInitialGameState(
      { ...baseConfig, playStyle: 'normal', playerCount: 2, deckCount: 1 },
      () => 0.2
    );
    const customState: TractorState = {
      ...initial,
      targetCardsToWin: null,
      track: [makeCard(7, 'hearts')],
      players: [
        { ...initial.players[0], hand: [makeCard(2, 'spades'), makeCard(7, 'diamonds')] },
        { ...initial.players[1], hand: [makeCard(4, 'hearts')] },
      ],
      currentPlayerIndex: 0,
    };

    // Even if index 1 is requested, normal mode enforces index 0 (2♠)
    const afterPlay = playCardAt(customState, 1);
    expect(afterPlay.phase).toBe('playing');
    expect(afterPlay.track[1].rank).toBe(2);
  });

  it('smart AI picks highest-yield match and holds Joker when track is small', () => {
    const initial = createInitialGameState(
      { ...baseConfig, playStyle: 'pick3', aiDifficulty: 'smart', playerCount: 2, deckCount: 1 },
      () => 0.2
    );
    const stateWithTwoMatches: TractorState = {
      ...initial,
      track: [makeCard(3, 'spades'), makeCard(8, 'hearts'), makeCard(5, 'clubs')],
      players: [
        initial.players[0],
        {
          ...initial.players[1],
          hand: [
            makeCard(5, 'diamonds'), // yields 2 cards
            makeCard(3, 'hearts'),   // yields 4 cards (BEST!)
            makeJoker('big'),        // track < 6, smart AI saves Joker!
            makeCard(9, 'spades'),
            makeCard(10, 'spades'),
          ],
        },
      ],
      currentPlayerIndex: 1,
    };

    expect(chooseAiCardIndex(stateWithTwoMatches, () => 0.5)).toBe(1);
    expect(previewCardHaul(stateWithTwoMatches.track, makeCard(3, 'hearts')).count).toBe(4);
  });

  it('smart AI unleashes Joker when track has 6 or more cards', () => {
    const initial = createInitialGameState(
      { ...baseConfig, playStyle: 'pick3', aiDifficulty: 'smart', playerCount: 2, deckCount: 1 },
      () => 0.2
    );
    const bigTrackState: TractorState = {
      ...initial,
      track: [
        makeCard(2, 'spades'),
        makeCard(4, 'hearts'),
        makeCard(6, 'clubs'),
        makeCard(8, 'diamonds'),
        makeCard(10, 'spades'),
        makeCard(12, 'hearts'),
      ],
      players: [
        initial.players[0],
        {
          ...initial.players[1],
          hand: [makeCard(9, 'clubs'), makeCard(11, 'diamonds'), makeJoker('big'), makeCard(1, 'hearts'), makeCard(3, 'hearts')],
        },
      ],
      currentPlayerIndex: 1,
    };

    expect(chooseAiCardIndex(bigTrackState, () => 0.5)).toBe(2);
  });

  it('allows Joker to sweep the entire non-empty track', () => {
    const initial = createInitialGameState(
      { ...baseConfig, playerCount: 2, deckCount: 1, includeJokers: true },
      () => 0.3
    );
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

  it('ends the game when only one player has cards left or target is reached', () => {
    const initial = createInitialGameState({ ...baseConfig, playerCount: 2, deckCount: 1 }, () => 0.4);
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
    expect(afterResolve.phase).toBe('finished');
    expect(afterResolve.winnerId).toBe('p1');
  });
});
