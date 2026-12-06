import React, { useState } from 'react';
import { Sparkles, Users, Bot, Zap, Play, Check, Minus, Plus, Layers } from 'lucide-react';
import type { CardThemeId } from '../../core/types';
import { THEME_LIST } from '../../themes/cardThemes';
import { PlayingCard } from './PlayingCard';
import {
  MAX_DECK_COUNT,
  MIN_DECK_COUNT,
  type GameMode,
  type RulePreset,
  type TractorConfig,
} from './engine';
import { soundEngine } from '../../core/sound';

interface TractorSetupModalProps {
  initialConfig: TractorConfig;
  onStart: (config: TractorConfig) => void;
  onCancel?: () => void;
}

export const TractorSetupModal: React.FC<TractorSetupModalProps> = ({
  initialConfig,
  onStart,
  onCancel,
}) => {
  const [theme, setTheme] = useState<CardThemeId>(initialConfig.theme);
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
      mode,
      playerCount: effectivePlayers,
      deckCount,
      rulePreset,
      includeJokers,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#ffeef6] via-[#fff7eb] to-[#eaf6ff] flex items-center justify-center p-4">
      <div className="animate-pop-in w-full max-w-2xl rounded-[2rem] bg-white shadow-2xl border-4 border-pink-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#ff6ba9] via-[#ff8370] to-[#ffbe4f] px-6 py-5 text-white flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2">🚂 纸牌拖拉机 · 开局设置</h1>
            <p className="text-xs sm:text-sm text-white/95 mt-0.5 font-medium">
              默认 4 人局 · 2 盒牌，空当接龙竖排叠加一眼看全！
            </p>
          </div>
          {onCancel && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onCancel();
              }}
              className="btn-3d px-3.5 py-2 rounded-xl bg-white/25 hover:bg-white/35 text-sm font-black cursor-pointer border border-white/30"
            >
              返回大厅
            </button>
          )}
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* 1. Theme Picker */}
          <div className="space-y-2.5">
            <label className="text-sm font-black text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-pink-500" />
              第一步：选择卡牌主题
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                    className={`btn-3d relative rounded-2xl p-3 text-center border-2 transition cursor-pointer flex sm:flex-col items-center gap-3 sm:gap-2 ${
                      selected
                        ? 'border-pink-500 border-b-4 bg-gradient-to-b from-pink-50 to-amber-50/70 shadow-lg'
                        : 'border-slate-200 border-b-4 bg-slate-50/70 hover:border-pink-300'
                    }`}
                  >
                    {selected && (
                      <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-pink-500 text-white flex items-center justify-center shadow-sm">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                    <div className="flex items-center -space-x-4 shrink-0 pt-1">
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
                    <div className="text-left sm:text-center">
                      <div className="font-black text-sm text-slate-800">
                        {item.badgeEmoji} {item.name}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        {item.tagline}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Mode & Player Count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="text-sm font-black text-slate-700 block">第二步：对战模式</span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setMode('ai');
                  }}
                  className={`btn-3d p-3 rounded-2xl border-2 border-b-4 font-black text-sm flex flex-col items-center gap-1 cursor-pointer ${
                    mode === 'ai'
                      ? 'border-sky-500 bg-sky-50 text-sky-800'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <Bot className="w-5 h-5" />
                  <span>人机对战</span>
                  <span className="text-[11px] font-semibold opacity-75">默认 4 人热闹局</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setMode('local2p');
                  }}
                  className={`btn-3d p-3 rounded-2xl border-2 border-b-4 font-black text-sm flex flex-col items-center gap-1 cursor-pointer ${
                    mode === 'local2p'
                      ? 'border-rose-500 bg-rose-50 text-rose-800'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <Users className="w-5 h-5" />
                  <span>双人亲子</span>
                  <span className="text-[11px] font-semibold opacity-75">同屏轮流按</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-black text-slate-700 block">
                {mode === 'ai' ? '第三步：参与人数' : '第三步：亲子说明'}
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
                      className={`btn-3d py-3.5 rounded-2xl border-2 border-b-4 font-black text-sm cursor-pointer ${
                        playerCount === cnt
                          ? 'border-amber-500 bg-amber-50 text-amber-800'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {cnt} 人局
                      {cnt === 4 && (
                        <span className="block text-[10px] font-bold text-amber-600">默认</span>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-rose-50 border-2 border-rose-200 text-xs font-semibold text-rose-800 leading-relaxed">
                  👨‍👧 上方为 2 号玩家（爸爸/妈妈），下方为 1 号玩家（{initialConfig.playerName}），轮流点击大按钮出牌！
                </div>
              )}
            </div>
          </div>

          {/* 3. Deck Count Stepper (Default 2 Boxes, +/- adjustable) */}
          <div className="rounded-2xl bg-gradient-to-r from-amber-50 via-rose-50/70 to-sky-50 border-2 border-amber-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-400 text-white flex items-center justify-center shadow-sm shrink-0">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-black text-slate-800">
                  第四步：选择牌的盒数（默认 2 盒）
                </div>
                <div className="text-xs font-semibold text-slate-600 mt-0.5">
                  当前共 <span className="text-rose-600 font-black">{totalCards}</span> 张牌 ·
                  每人开局分得 <span className="text-amber-700 font-black">{perPlayerCards}</span> 张
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                disabled={deckCount <= MIN_DECK_COUNT}
                onClick={() => {
                  soundEngine.playClick();
                  setDeckCount((v) => Math.max(MIN_DECK_COUNT, v - 1));
                }}
                aria-label="减少一盒牌"
                className="btn-3d w-11 h-11 rounded-2xl bg-white border-2 border-amber-300 border-b-4 text-slate-800 flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Minus className="w-5 h-5 stroke-[3]" />
              </button>

              <div className="min-w-[82px] text-center px-3 py-2 rounded-2xl bg-white border-2 border-amber-300 shadow-inner">
                <span className="text-xl font-black text-rose-600">{deckCount}</span>
                <span className="text-xs font-black text-slate-600 ml-1">盒牌</span>
              </div>

              <button
                type="button"
                disabled={deckCount >= MAX_DECK_COUNT}
                onClick={() => {
                  soundEngine.playClick();
                  setDeckCount((v) => Math.min(MAX_DECK_COUNT, v + 1));
                }}
                aria-label="增加一盒牌"
                className="btn-3d w-11 h-11 rounded-2xl bg-white border-2 border-amber-300 border-b-4 text-slate-800 flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Plus className="w-5 h-5 stroke-[3]" />
              </button>
            </div>
          </div>

          {/* 4. Pace & Magic Jokers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-slate-50 border-2 border-slate-200 p-3 flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-black text-slate-800 flex items-center gap-1">
                  <Zap className="w-4 h-4 text-amber-500" />
                  对局节奏
                </div>
                <div className="text-[11px] font-medium text-slate-500">
                  {rulePreset === 'quick' ? '3-5 分钟欢乐快局（推荐）' : '经典完整局（收光对手全部牌）'}
                </div>
              </div>
              <div className="flex rounded-xl bg-slate-200 p-1 text-xs font-black shrink-0">
                <button
                  type="button"
                  onClick={() => setRulePreset('quick')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer transition ${
                    rulePreset === 'quick' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  快局
                </button>
                <button
                  type="button"
                  onClick={() => setRulePreset('classic')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer transition ${
                    rulePreset === 'classic' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  完整
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIncludeJokers((v) => !v);
              }}
              className={`rounded-2xl border-2 p-3 flex items-center justify-between gap-2 text-left cursor-pointer transition ${
                includeJokers
                  ? 'bg-purple-50 border-purple-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div>
                <div className="text-sm font-black text-slate-800">🃏 加入魔法大小王</div>
                <div className="text-[11px] font-medium text-slate-500">
                  打出大王/小王可直接收走全桌牌
                </div>
              </div>
              <span
                className={`w-11 h-6 rounded-full p-0.5 transition flex items-center shrink-0 ${
                  includeJokers ? 'bg-purple-500 justify-end' : 'bg-slate-300 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
              </span>
            </button>
          </div>

          {/* Start CTA */}
          <button
            type="button"
            onClick={handleStart}
            className="btn-3d w-full py-4 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 text-white font-black text-lg border-b-[5px] border-rose-700 shadow-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-6 h-6 fill-current" />
            发 {deckCount} 盒牌！开始 {effectivePlayers} 人拖拉机
          </button>
        </div>
      </div>
    </div>
  );
};
