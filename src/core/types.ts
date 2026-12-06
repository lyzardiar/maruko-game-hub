export type CardThemeId = 'classic' | 'pokemon' | 'sakura';

export interface GameEntry {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  emoji: string;
  ageTag: string;
  status: 'ready' | 'coming_soon';
  accentGradient: string;
  tags: string[];
}

export interface StickerBadge {
  id: string;
  name: string;
  emoji: string;
  description: string;
  unlockHint: string;
}

export interface PlayerProgress {
  playerName: string;
  stars: number;
  gamesPlayed: number;
  gamesWon: number;
  biggestHaul: number;
  unlockedStickers: string[];
  soundEnabled: boolean;
  favoriteTheme: CardThemeId;
}
