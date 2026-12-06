import type { GameEntry } from './types';

/**
 * Central game platform registry — 4 ready-to-play games for Maruko!
 */
export const GAME_REGISTRY: GameEntry[] = [
  {
    id: 'tractor',
    title: '纸牌拖拉机',
    subtitle: '空当接龙 · 三选一策略',
    description: '经典、宠物小精灵、百变小樱三套主题，支持分级 AI 与双人亲子对战。',
    emoji: '🚂',
    ageTag: '策略纸牌',
    status: 'ready',
    accentGradient: 'from-pink-400 via-rose-400 to-amber-400',
    tags: ['3 套主题', '三选一 / 盲翻', '1~4 盒牌'],
  },
  {
    id: 'tetris',
    title: '糖果俄罗斯方块',
    subtitle: '经典益智 · 落点预览',
    description: '旋转拼接彩色宝石方块，消行拿高分！自带慢速萌新模式与落点虚影。',
    emoji: '🧱',
    ageTag: '空间思维',
    status: 'ready',
    accentGradient: 'from-violet-500 via-indigo-500 to-sky-400',
    tags: ['落点提示', '3 档速度', '触屏 / 键盘'],
  },
  {
    id: 'bubble',
    title: '彩虹泡泡龙',
    subtitle: '瞄准反弹 · 连锁消除',
    description: '拖动瞄准发射彩色泡泡，凑齐 3 个同色嘭嘭消除，还有彩虹万能泡泡！',
    emoji: '🫧',
    ageTag: '手眼协调',
    status: 'ready',
    accentGradient: 'from-cyan-400 via-teal-400 to-emerald-400',
    tags: ['反弹虚线', '悬空掉落', '彩虹泡泡'],
  },
  {
    id: 'memory',
    title: '萌宠记忆翻翻乐',
    subtitle: '多主题卡面 · 专注力',
    description: '翻开两张隐藏卡片找到好朋友，支持百变小樱、宠物小精灵与经典卡面！',
    emoji: '🎴',
    ageTag: '记忆训练',
    status: 'ready',
    accentGradient: 'from-amber-400 via-orange-400 to-rose-400',
    tags: ['3 套卡面', '3 档难度', '连击奖励'],
  },
];
