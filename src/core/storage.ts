import type { CardThemeId, PlayerProgress, StickerBadge } from './types';

const STORAGE_KEY = 'maruko_game_hub_progress_v1';

export const STICKER_CATALOG: StickerBadge[] = [
  {
    id: 'first-play',
    name: '初出茅庐小车长',
    emoji: '🚂',
    description: '完成了第一局纸牌拖拉机！',
    unlockHint: '玩 1 局拖拉机',
  },
  {
    id: 'first-win',
    name: '闪亮小冠军',
    emoji: '👑',
    description: '赢得了第一场游戏胜利！',
    unlockHint: '赢得 1 局拖拉机',
  },
  {
    id: 'big-haul',
    name: '超级大丰收',
    emoji: '🌟',
    description: '单次收走 8 张或以上的牌！',
    unlockHint: '拖拉机单次收牌 ≥ 8 张',
  },
  {
    id: 'tetris-builder',
    name: '方块小建筑师',
    emoji: '🧱',
    description: '在糖果俄罗斯方块中消除了 5 行以上！',
    unlockHint: '俄罗斯方块单局消行 ≥ 5',
  },
  {
    id: 'bubble-shooter',
    name: '泡泡神射手',
    emoji: '🫧',
    description: '在彩虹泡泡龙中拿到 300 分以上！',
    unlockHint: '泡泡龙单局得分 ≥ 300',
  },
  {
    id: 'memory-master',
    name: '超级记忆王',
    emoji: '🎴',
    description: '成功通关一局萌宠记忆翻翻乐！',
    unlockHint: '完成 1 局记忆翻翻乐',
  },
  {
    id: 'pokemon-fan',
    name: '精灵训练家',
    emoji: '⚡',
    description: '使用“宠物小精灵”主题完成对局！',
    unlockHint: '用宠物小精灵主题玩 1 局',
  },
  {
    id: 'sakura-fan',
    name: '星梦魔法师',
    emoji: '🌸',
    description: '使用“百变小樱”主题完成对局！',
    unlockHint: '用百变小樱主题玩 1 局',
  },
  {
    id: 'star-collector',
    name: '星星收藏家',
    emoji: '🏆',
    description: '累计获得 15 颗快乐小星星！',
    unlockHint: '累计攒够 15 颗星',
  },
];

export const DEFAULT_PROGRESS: PlayerProgress = {
  playerName: '小丸子',
  stars: 0,
  gamesPlayed: 0,
  gamesWon: 0,
  biggestHaul: 0,
  unlockedStickers: [],
  soundEnabled: true,
  favoriteTheme: 'sakura',
};

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      unlockedStickers: Array.isArray(parsed.unlockedStickers)
        ? parsed.unlockedStickers
        : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private mode issues.
  }
}

export interface MatchOutcome {
  won: boolean;
  theme: CardThemeId;
  maxSingleHaul: number;
}

export function recordMatchResult(
  current: PlayerProgress,
  outcome: MatchOutcome
): { next: PlayerProgress; newlyUnlocked: StickerBadge[]; earnedStars: number } {
  const earnedStars = outcome.won ? 3 : 1;
  const nextStars = current.stars + earnedStars;
  const nextGamesPlayed = current.gamesPlayed + 1;
  const nextGamesWon = current.gamesWon + (outcome.won ? 1 : 0);
  const nextBiggestHaul = Math.max(current.biggestHaul, outcome.maxSingleHaul);

  const unlocked = new Set(current.unlockedStickers);
  const newlyUnlockedIds: string[] = [];

  const tryUnlock = (id: string, condition: boolean) => {
    if (condition && !unlocked.has(id)) {
      unlocked.add(id);
      newlyUnlockedIds.push(id);
    }
  };

  tryUnlock('first-play', nextGamesPlayed >= 1);
  tryUnlock('first-win', nextGamesWon >= 1);
  tryUnlock('big-haul', nextBiggestHaul >= 8);
  tryUnlock('pokemon-fan', outcome.theme === 'pokemon');
  tryUnlock('sakura-fan', outcome.theme === 'sakura');
  tryUnlock('star-collector', nextStars >= 15);

  const next: PlayerProgress = {
    ...current,
    stars: nextStars,
    gamesPlayed: nextGamesPlayed,
    gamesWon: nextGamesWon,
    biggestHaul: nextBiggestHaul,
    unlockedStickers: Array.from(unlocked),
    favoriteTheme: outcome.theme,
  };

  saveProgress(next);

  const newlyUnlocked = STICKER_CATALOG.filter((s) => newlyUnlockedIds.includes(s.id));
  return { next, newlyUnlocked, earnedStars };
}

export interface ArcadeRewardInput {
  earnedStars: number;
  won?: boolean;
  stickerId?: string;
}

export function recordArcadeReward(
  current: PlayerProgress,
  input: ArcadeRewardInput
): { next: PlayerProgress; newlyUnlocked: StickerBadge[]; earnedStars: number } {
  const starsToAdd = Math.max(0, input.earnedStars);
  const nextStars = current.stars + starsToAdd;
  const unlocked = new Set(current.unlockedStickers);
  const newlyUnlockedIds: string[] = [];

  const tryUnlock = (id: string, condition: boolean) => {
    if (condition && !unlocked.has(id)) {
      unlocked.add(id);
      newlyUnlockedIds.push(id);
    }
  };

  if (input.stickerId) {
    tryUnlock(input.stickerId, true);
  }
  tryUnlock('star-collector', nextStars >= 15);

  const next: PlayerProgress = {
    ...current,
    stars: nextStars,
    gamesPlayed: current.gamesPlayed + 1,
    gamesWon: current.gamesWon + (input.won ? 1 : 0),
    unlockedStickers: Array.from(unlocked),
  };

  saveProgress(next);

  const newlyUnlocked = STICKER_CATALOG.filter((s) => newlyUnlockedIds.includes(s.id));
  return { next, newlyUnlocked, earnedStars: starsToAdd };
}
