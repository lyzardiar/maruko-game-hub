import type { GameEntry } from './types';

/**
 * Central game platform registry.
 * Add new games here as Maruko's game hub grows!
 */
export const GAME_REGISTRY: GameEntry[] = [
  {
    id: 'tractor',
    title: '纸牌拖拉机',
    subtitle: '拉火车 · 钓小鱼',
    description: '轮流出牌排成小火车，遇到相同数字就能一口气收走中间所有纸牌！支持经典、宠物小精灵、百变小樱三大主题。',
    emoji: '🚂',
    ageTag: '6-10 岁推荐',
    status: 'ready',
    accentGradient: 'from-pink-400 via-rose-400 to-amber-300',
    tags: ['3 套卡牌主题', '人机 / 双人亲子', '3-5 分钟一局'],
  },
  {
    id: 'memory-match',
    title: '萌宠记忆翻翻乐',
    subtitle: '专注力大挑战',
    description: '翻开两张隐藏卡片找到好朋友，锻炼观察力与记忆力！',
    emoji: '🎴',
    ageTag: '即将上线',
    status: 'coming_soon',
    accentGradient: 'from-sky-400 to-indigo-400',
    tags: ['记忆训练', '多主题卡面'],
  },
  {
    id: 'math-24',
    title: '魔法算术 24 点',
    subtitle: '加减乘除小天才',
    description: '用 4 张数字卡片凑出目标数字，在趣味闯关中变身数学小达人！',
    emoji: '✨',
    ageTag: '即将上线',
    status: 'coming_soon',
    accentGradient: 'from-emerald-400 to-teal-400',
    tags: ['趣味算术', '闯关星星'],
  },
  {
    id: 'gomoku',
    title: '彩虹五子棋',
    subtitle: '小小策略家',
    description: '和可爱 AI 小伙伴来一场轻松的五子连珠对决吧！',
    emoji: '🌈',
    ageTag: '即将上线',
    status: 'coming_soon',
    accentGradient: 'from-violet-400 to-purple-400',
    tags: ['逻辑思维', '亲子同玩'],
  },
];
