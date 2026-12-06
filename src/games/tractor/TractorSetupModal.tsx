import React, { useState } from 'react';
import {
  Sparkles,
  Users,
  Bot,
  Zap,
  Play,
  Check,
  Minus,
  Plus,
  Layers,
  Brain,
  Shuffle,
} from 'lucide-react';
import type { CardThemeId } from '../../core/types';
import { THEME_LIST } from '../../themes/cardThemes';
import { PlayingCard } from './PlayingCard';
import {
  MAX_DECK_COUNT,
  MIN_DECK_COUNT,
  type AiDifficulty,
  type GameMode,
  type PlayStyle,
  type RulePreset,
  type TractorConfig,
} from './engine';
import { soundEngine } from '../../core/sound';

interface TractorSetupModalProps {
  initialConfig: TractorConfig;
  onStart: (config: TractorConfig) => void;
  onCancel?: () => void;
}

const AI_TIERS: Array<{
  id: AiDifficulty;
  emoji: string;
  label: string;
  desc: string;
}> = [
  { id: 'easy', emoji: '🐣', label: '小迷糊', desc: '新手推荐 · 容易赢' },
  { id: 'normal', emoji: '🦊', label: '机灵鬼', desc: '会找配对 · 势均力敌' },
  { id: 'smart', emoji: '👑', label: '小大师', desc: '挑大串 · 会攒王牌' },
];

export const TractorSetupModal: React.FC<TractorSetupModalProps> = ({
  initialConfig,
  onStart,
  onCancel,
}) => {
  const [theme, setTheme] = useState<CardThemeId>(initialConfig.theme);
  const [playStyle, setPlayStyle] = useState<PlayStyle>(initialConfig.playStyle);
  const [aiDifficulty, setAiDifficulty] = useState<AiDifficulty>(initialConfig.aiDifficulty);
  const [mode, setMode] = useState<GameMode>(initialConfig.mode);
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(initialConfig.playerCount);
  const [deckCount, setDeckCount] = useState<number>(initialConfig.deckCount);
  const [rulePreset, setRulePreset] = useState<RulePreset>(initialConfig.rulePreset);
  const [includeJokers, setIncludeJokers] = useState<boolean>(initialConfig.includeJokers);

  const effectivePlayers = mode === 'local2p' ? 2 : playerCount;
  const totalCards = (includeJokers ? 54 : 52) * deckCount;
  const perPlayerCards = Math.floor(totalCards / effectivePlayers);

  const handleStart = () => {
    soundEngine.playClick();
    onStart({
      ...initialConfig,
      theme,
      playStyle,
      aiDifficulty,
      mode,
      playerCount: effectivePlayers,
      deckCount,
      rulePreset,
      includeJokers,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#ffeef6] via-[#fff7eb] to-[#eaf6ff] flex items-center justify-center p-3 sm:p-4">
      <div className="animate-pop-in w-full max-w-2xl rounded-[2rem] bg-white shadow-2xl border-4 border-pink-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#ff6ba9] via-[#ff8370] to-[#ffbe4f] px-5 sm:px-6 py-4 text-white flex items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-black flex items-center gap-2">
              🚂 纸牌拖拉机 · 开局设置
            </h1>
            <p className="text-xs sm:text-sm text-white/95 mt-0.5 font-medium">
              支持「三选一策略」与「正常盲翻」，自由搭配 AI 难度与盒数！
            </p>
          </div>
          {onCancel && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onCancel();
              }}
              className="btn-3d px-3 py-1.5 rounded-xl bg-white/25 hover:bg-white/35 text-xs sm:text-sm font-black cursor-pointer border border-white/30 shrink-0"
            >
              返回大厅
            </button>
          )}
        </div>

        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
          {/* 1. Theme Picker */}
          <div className="space-y-2">
            <label className="text-sm font-black text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-pink-500" />
              1. 选择卡牌主题
            </label>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {THEME_LIST.map((item) => {
                const selected = theme === item.id;
                const sampleSuit = item.id === 'pokemon' ? 'spades' : 'hearts';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setTheme(item.id);
                    }}
                    className={`btn-3d relative rounded-2xl p-2.5 sm:p-3 text-center border-2 border-b-4 transition cursor-pointer flex flex-col items-center gap-1.5 ${
                      selected
                        ? 'border-pink-500 bg-gradient-to-b from-pink-50 to-amber-50/70 shadow-md'
                        : 'border-slate-200 bg-slate-50/70 hover:border-pink-300'
                    }`}
                  >
                    {selected && (
                      <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-pink-500 text-white flex items-center justify-center shadow-xs">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                    <div className="flex items-center -space-x-5 pt-0.5 scale-90 sm:scale-100">
                      <div className="-rotate-6">
                        <PlayingCard faceDown theme={item.id} size="xs" />
                      </div>
                      <div className="rotate-6">
                        <PlayingCard
                          theme={item.id}
                          size="xs"
                          card={{
                            id: `setup-${item.id}`,
                            deckIndex: 1,
                            suit: sampleSuit,
                            rank: 1,
                            rankLabel: 'A',
                            isJoker: false,
                          }}
                        />
                      </div>
                    </div>
                    <div className="font-black text-xs sm:text-sm text-slate-800">
                      {item.badgeEmoji} {item.shortName}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Play Style: Pick-3 Strategy vs Normal Blind */}
          <div className="space-y-2">
            <span className="text-sm font-black text-slate-700 flex items-center gap-1.5">
              <Brain className="w-4 h-4 text-violet-500" />
              2. 玩法模式（正常 vs 三选一）
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPlayStyle('pick3');
                }}
                className={`btn-3d relative p-3 rounded-2xl border-2 border-b-4 text-left cursor-pointer ${
                  playStyle === 'pick3'
                    ? 'border-violet-500 bg-violet-50/90 text-violet-950 shadow-sm'
                    : 'border-slate-200 bg-slate-50/60 text-slate-600 hover:border-slate-300'
                }`}
              >
                <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-black">
                  推荐
                </span>
                <div className="flex items-center gap-1.5 font-black text-sm">
                  <Brain className="w-4 h-4 text-violet-600 shrink-0" />
                  <span>三选一策略</span>
                </div>
                <p className="text-[11px] opacity-80 mt-1 leading-snug">
                  亮出 3 张手牌任选 1 张出，看桌面挑大串、攒王牌！
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPlayStyle('normal');
                }}
                className={`btn-3d p-3 rounded-2xl border-2 border-b-4 text-left cursor-pointer ${
                  playStyle === 'normal'
                    ? 'border-emerald-500 bg-emerald-50/90 text-emerald-950 shadow-sm'
                    : 'border-slate-200 bg-slate-50/60 text-slate-600 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 font-black text-sm">
                  <Shuffle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>正常盲翻</span>
                </div>
                <p className="text-[11px] opacity-80 mt-1 leading-snug">
                  传统儿童拖拉机，每回合直接翻出顶部第 1 张牌。
                </p>
              </button>
            </div>
          </div>

          {/* 3. Mode & Players */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-2">
              <span className="text-sm font-black text-slate-700 block">3. 对战模式</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setMode('ai');
                  }}
                  className={`btn-3d p-2.5 rounded-2xl border-2 border-b-4 font-black text-xs sm:text-sm flex flex-col items-center gap-1 cursor-pointer ${
                    mode === 'ai'
                      ? 'border-sky-500 bg-sky-50 text-sky-900'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <Bot className="w-4 h-4" />
                  <span>人机对战</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setMode('local2p');
                  }}
                  className={`btn-3d p-2.5 rounded-2xl border-2 border-b-4 font-black text-xs sm:text-sm flex flex-col items-center gap-1 cursor-pointer ${
                    mode === 'local2p'
                      ? 'border-rose-500 bg-rose-50 text-rose-900'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>双人亲子</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-black text-slate-700 block">
                {mode === 'ai' ? '4. 参与人数' : '4. 亲子说明'}
              </span>
              {mode === 'ai' ? (
                <div className="grid grid-cols-3 gap-2">
                  {([2, 3, 4] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setPlayerCount(cnt);
                      }}
                      className={`btn-3d py-2.5 rounded-2xl border-2 border-b-4 font-black text-xs sm:text-sm cursor-pointer ${
                        playerCount === cnt
                          ? 'border-amber-500 bg-amber-50 text-amber-900'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {cnt} 人局
                      {cnt === 4 && (
                        <span className="block text-[9px] font-bold text-amber-600">默认</span>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-2.5 rounded-2xl bg-rose-50 border-2 border-rose-200 text-[11px] font-semibold text-rose-800 leading-relaxed">
                  👨‍👧 左侧上方为 2 号玩家，下方为 {initialConfig.playerName}，轮流点牌出击！
                </div>
              )}
            </div>
          </div>

          {/* 4. Graded AI Difficulty Selector */}
          {mode === 'ai' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-black text-slate-700">5. AI 伙伴难度分级</span>
                {playStyle === 'normal' && (
                  <span className="text-[11px] font-bold text-slate-400">
                    （三选一模式下生效）
                  </span>
                )}
              </div>
              <div
                className={`grid grid-cols-3 gap-2 transition ${
                  playStyle === 'normal' ? 'opacity-50' : ''
                }`}
              >
                {AI_TIERS.map((tier) => {
                  const selected = aiDifficulty === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setAiDifficulty(tier.id);
                      }}
                      className={`btn-3d p-2.5 rounded-2xl border-2 border-b-4 text-center cursor-pointer ${
                        selected
                          ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-xs'
                          : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-lg leading-none">{tier.emoji}</div>
                      <div className="font-black text-xs sm:text-sm mt-1">{tier.label}</div>
                      <div className="text-[10px] opacity-75 mt-0.5 leading-tight">{tier.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. Deck Count Stepper + Pace & Jokers */}
          <div className="rounded-2xl bg-gradient-to-r from-amber-50 via-rose-50/70 to-sky-50 border-2 border-amber-200 p-3 sm:p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-400 text-white flex items-center justify-center shadow-sm shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-black text-slate-800">
                  牌的盒数（共 {totalCards} 张 · 每人 {perPlayerCards} 张）
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <button
                    type="button"
                    onClick={() => setRulePreset(rulePreset === 'quick' ? 'classic' : 'quick')}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 underline decoration-dotted cursor-pointer"
                  >
                    <Zap className="w-3 h-3 text-amber-500" />
                    {rulePreset === 'quick' ? '欢乐快局' : '经典完整局'}（点此切换）
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setIncludeJokers((v) => !v);
                    }}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black cursor-pointer border ${
                      includeJokers
                        ? 'bg-purple-100 border-purple-300 text-purple-800'
                        : 'bg-slate-100 border-slate-300 text-slate-500'
                    }`}
                  >
                    🃏 大小王：{includeJokers ? '开' : '关'}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={deckCount <= MIN_DECK_COUNT}
                onClick={() => {
                  soundEngine.playClick();
                  setDeckCount((v) => Math.max(MIN_DECK_COUNT, v - 1));
                }}
                aria-label="减少一盒牌"
                className="btn-3d w-10 h-10 rounded-xl bg-white border-2 border-amber-300 border-b-4 text-slate-800 flex items-center justify-center cursor-pointer disabled:opacity-40"
              >
                <Minus className="w-4 h-4 stroke-[3]" />
              </button>

              <div className="min-w-[72px] text-center px-2.5 py-1.5 rounded-xl bg-white border-2 border-amber-300 shadow-inner">
                <span className="text-lg font-black text-rose-600">{deckCount}</span>
                <span className="text-xs font-black text-slate-600 ml-0.5">盒</span>
              </div>

              <button
                type="button"
                disabled={deckCount >= MAX_DECK_COUNT}
                onClick={() => {
                  soundEngine.playClick();
                  setDeckCount((v) => Math.min(MAX_DECK_COUNT, v + 1));
                }}
                aria-label="增加一盒牌"
                className="btn-3d w-10 h-10 rounded-xl bg-white border-2 border-amber-300 border-b-4 text-slate-800 flex items-center justify-center cursor-pointer disabled:opacity-40"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>

          {/* Start CTA */}
          <button
            type="button"
            onClick={handleStart}
            className="btn-3d w-full py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 text-white font-black text-base sm:text-lg border-b-[5px] border-rose-700 shadow-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
            开始 {playStyle === 'pick3' ? '三选一策略' : '正常盲翻'} · {effectivePlayers} 人 {deckCount} 盒局
          </button>
        </div>
      </div>
    </div>
  );
};
