import type { CardThemeId } from '../core/types';

export type Suit = 'spades' | 'hearts' | 'clubs' | 'diamonds';

export interface SuitThemeMeta {
  symbol: string;
  label: string;
  colorClass: string;
  hex: string;
  bgTint: string;
  borderTint: string;
}

export interface AiCharacter {
  name: string;
  avatarEmoji: string;
  playLines: string[];
  collectLines: string[];
}

export interface CardThemeConfig {
  id: CardThemeId;
  name: string;
  shortName: string;
  tagline: string;
  badgeEmoji: string;
  previewGradient: string;
  tableBgClass: string;
  boardBgClass: string;
  sidebarBgClass: string;
  tableAccentRing: string;
  headerPillClass: string;
  cardSurfaceClass: string;
  cardBorderClass: string;
  primaryBtnClass: string;
  collectCallout: string;
  jokerCallout: string;
  suits: Record<Suit, SuitThemeMeta>;
  aiCharacters: AiCharacter[];
}

export const CARD_THEMES: Record<CardThemeId, CardThemeConfig> = {
  classic: {
    id: 'classic',
    name: '经典皇家扑克',
    shortName: '经典',
    tagline: '祖母绿皇家牌桌 + 象牙质感扑克',
    badgeEmoji: '♠️',
    previewGradient: 'from-emerald-600 via-teal-600 to-emerald-800',
    tableBgClass: 'bg-gradient-to-br from-[#0b2e24] via-[#104335] to-[#08211a]',
    boardBgClass: 'bg-gradient-to-b from-[#135442]/90 to-[#0c3b2e]/95 border-amber-300/45',
    sidebarBgClass: 'bg-[#09241c]/75 border-amber-300/25',
    tableAccentRing: 'border-amber-300/45',
    headerPillClass: 'bg-[#061a14]/70 text-amber-100 border-amber-300/35',
    // 100% SOLID OPAQUE ivory card face — never bleeds through!
    cardSurfaceClass: 'bg-[#fffdf8]',
    cardBorderClass: 'border-stone-300',
    primaryBtnClass: 'bg-gradient-to-b from-amber-300 via-amber-400 to-orange-400 text-stone-950 border-b-amber-700',
    collectCallout: '嘟嘟——小火车大丰收！',
    jokerCallout: '王牌降临！全桌通吃！',
    suits: {
      spades: {
        symbol: '♠',
        label: '黑桃',
        colorClass: 'text-slate-900',
        hex: '#0f172a',
        bgTint: '#f1f5f9',
        borderTint: '#cbd5e1',
      },
      hearts: {
        symbol: '♥',
        label: '红桃',
        colorClass: 'text-rose-600',
        hex: '#e11d48',
        bgTint: '#fff1f2',
        borderTint: '#fecdd3',
      },
      clubs: {
        symbol: '♣',
        label: '梅花',
        colorClass: 'text-slate-900',
        hex: '#0f172a',
        bgTint: '#f1f5f9',
        borderTint: '#cbd5e1',
      },
      diamonds: {
        symbol: '♦',
        label: '方片',
        colorClass: 'text-rose-600',
        hex: '#e11d48',
        bgTint: '#fff1f2',
        borderTint: '#fecdd3',
      },
    },
    aiCharacters: [
      {
        name: '小熊船长',
        avatarEmoji: '🧸',
        playLines: ['看我的幸运牌！', '小火车开起来咯～', '这张牌怎么样？'],
        collectLines: ['哇哈哈，收走一大串！', '好多牌呀，真开心！'],
      },
      {
        name: '兔兔公主',
        avatarEmoji: '🐰',
        playLines: ['蹦蹦跳跳出一张～', '猜猜我翻到什么啦！', '轮到我出场喽！'],
        collectLines: ['耶！我接住相同数字啦！', '小兔子满载而归！'],
      },
      {
        name: '狐狸魔术师',
        avatarEmoji: '🦊',
        playLines: ['见证奇迹的时刻！', '魔术出牌，咻！', '接下来会是什么呢？'],
        collectLines: ['漂亮！整列牌归我啦！', '魔术大成功！'],
      },
    ],
  },

  pokemon: {
    id: 'pokemon',
    name: '宠物小精灵',
    shortName: '精灵',
    tagline: '精灵竞技场牌垫 + 雷火水草属性卡面',
    badgeEmoji: '⚡',
    previewGradient: 'from-amber-400 via-orange-400 to-rose-500',
    tableBgClass: 'bg-gradient-to-br from-[#0e2a47] via-[#114357] to-[#0b2738]',
    boardBgClass: 'bg-gradient-to-b from-[#13546b]/90 to-[#0c384a]/95 border-yellow-300/50',
    sidebarBgClass: 'bg-[#092036]/75 border-sky-300/25',
    tableAccentRing: 'border-yellow-300/60',
    headerPillClass: 'bg-[#07192b]/70 text-yellow-100 border-yellow-300/40',
    // 100% SOLID OPAQUE crisp light-cream TCG card face!
    cardSurfaceClass: 'bg-[#fffef7]',
    cardBorderClass: 'border-amber-400',
    primaryBtnClass: 'bg-gradient-to-b from-yellow-300 via-amber-400 to-orange-400 text-slate-950 border-b-orange-700',
    collectCallout: '就决定是你了！收服这串精灵牌！',
    jokerCallout: '大师球闪光！收服全场精灵！',
    suits: {
      spades: {
        symbol: '⚡',
        label: '雷电',
        colorClass: 'text-amber-600',
        hex: '#d97706',
        bgTint: '#fef3c7',
        borderTint: '#fcd34d',
      },
      hearts: {
        symbol: '🔥',
        label: '火焰',
        colorClass: 'text-orange-600',
        hex: '#ea580c',
        bgTint: '#ffedd5',
        borderTint: '#fdba74',
      },
      clubs: {
        symbol: '🍃',
        label: '草叶',
        colorClass: 'text-emerald-600',
        hex: '#059669',
        bgTint: '#d1fae5',
        borderTint: '#6ee7b7',
      },
      diamonds: {
        symbol: '💧',
        label: '水滴',
        colorClass: 'text-sky-600',
        hex: '#0284c7',
        bgTint: '#e0f2fe',
        borderTint: '#7dd3fc',
      },
    },
    aiCharacters: [
      {
        name: '皮卡小电',
        avatarEmoji: '⚡',
        playLines: ['皮卡皮卡！出击！', '十万伏特翻牌！', '看我的电气好运！'],
        collectLines: ['皮卡丘！收服成功啦！', '哇，一次收服好多张！'],
      },
      {
        name: '小火龙仔',
        avatarEmoji: '🔥',
        playLines: ['尾巴亮起来了，出牌！', '热乎乎的新牌来咯！', '火系精灵上场！'],
        collectLines: ['太棒啦！全部收进精灵球！', '火焰连击大丰收！'],
      },
      {
        name: '杰尼水宝',
        avatarEmoji: '💧',
        playLines: ['水枪发射，翻开一张！', '清凉一夏，看招！', '水系伙伴加油！'],
        collectLines: ['杰尼杰尼！收牌成功！', '水花四溅，大获全胜！'],
      },
    ],
  },

  sakura: {
    id: 'sakura',
    name: '百变小樱',
    shortName: '小樱',
    tagline: '星夜樱花绒布桌 + 鎏金魔法牌',
    badgeEmoji: '🌸',
    previewGradient: 'from-pink-400 via-rose-400 to-purple-500',
    // Luxurious deep plum-rose starlight velvet so ivory-pink gold cards pop crisply!
    tableBgClass: 'bg-gradient-to-br from-[#471d4e] via-[#66265d] to-[#341645]',
    boardBgClass: 'bg-gradient-to-b from-[#5d245e]/90 to-[#3f1847]/95 border-amber-200/50',
    sidebarBgClass: 'bg-[#2c1138]/72 border-pink-200/25',
    tableAccentRing: 'border-amber-200/55',
    headerPillClass: 'bg-[#240d2e]/75 text-pink-50 border-amber-200/40',
    // 100% SOLID OPAQUE warm pearl-blossom card face — zero transparency bleed!
    cardSurfaceClass: 'bg-[#fff8fb]',
    cardBorderClass: 'border-amber-400',
    primaryBtnClass: 'bg-gradient-to-b from-amber-200 via-pink-300 to-rose-400 text-purple-950 border-b-rose-700',
    collectCallout: '封印解除！星梦魔法牌全部收下！',
    jokerCallout: '星之杖闪耀！全桌魔法牌回归！',
    suits: {
      spades: {
        symbol: '⭐',
        label: '星辰',
        colorClass: 'text-purple-700',
        hex: '#7e22ce',
        bgTint: '#f3e8ff',
        borderTint: '#d8b4fe',
      },
      hearts: {
        symbol: '🌸',
        label: '樱花',
        colorClass: 'text-pink-600',
        hex: '#db2777',
        bgTint: '#fce7f3',
        borderTint: '#f9a8d4',
      },
      clubs: {
        symbol: '🪽',
        label: '羽翼',
        colorClass: 'text-sky-600',
        hex: '#0284c7',
        bgTint: '#e0f2fe',
        borderTint: '#bae6fd',
      },
      diamonds: {
        symbol: '🌙',
        label: '弯月',
        colorClass: 'text-amber-600',
        hex: '#d97706',
        bgTint: '#fef3c7',
        borderTint: '#fde68a',
      },
    },
    aiCharacters: [
      {
        name: '小可守护兽',
        avatarEmoji: '🦁',
        playLines: ['本大爷来抽魔法牌！', '吃完甜点就出牌～', '绝对没问题！'],
        collectLines: ['哈哈！全部封印回来啦！', '太厉害了，奖励布丁！'],
      },
      {
        name: '知世小画家',
        avatarEmoji: '🎀',
        playLines: ['这一张一定很优雅～', '记录最美出牌瞬间！', '轻轻翻开魔法牌～'],
        collectLines: ['真是太美妙的收获呢！', '魔法牌都齐聚啦！'],
      },
      {
        name: '小狼魔法师',
        avatarEmoji: '⚔️',
        playLines: ['风华招来，出牌！', '仔细看好这一张！', '我也不会认输的！'],
        collectLines: ['好！整串牌归位！', '配合得天衣无缝！'],
      },
    ],
  },
};

export const THEME_LIST: CardThemeConfig[] = [
  CARD_THEMES.sakura,
  CARD_THEMES.pokemon,
  CARD_THEMES.classic,
];
