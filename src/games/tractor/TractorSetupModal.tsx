import React, { useState } from 'react';
import { Sparkles, Users, Bot, Zap, Play, Check } from 'lucide-react';
import type { CardThemeId } from '../../core/types';
import { THEME_LIST } from '../../themes/cardThemes';
import { CardBackSvg } from '../../themes/ThemeSvgArt';
import type { GameMode, RulePreset, TractorConfig } from './engine';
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
  const [rulePreset, setRulePreset] = useState<RulePreset>(initialConfig.rulePreset);
  const [includeJokers, setIncludeJokers] = useState<boolean>(initialConfig.includeJokers);

  const handleStart = () => {
    soundEngine.playClick();
    onStart({
      ...initialConfig,
      theme,
      mode,
      playerCount: mode === 'local2p' ? 2 : playerCount,
      rulePreset,
      includeJokers,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-amber-50/70 to-sky-50 flex items-center justify-center p-4">
      <div className="animate-pop-in w-full max-w-2xl rounded-3xl bg-white shadow-2xl border-4 border-pink-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-400 via-rose-400 to-amber-400 px-6 py-5 text-white flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2">🚂 纸牌拖拉机 · 开局设置</h1>
            <p className="text-xs sm:text-sm text-white/90 mt-0.5">
              选好你喜欢的卡牌主题和小伙伴，马上发牌！
            </p>
          </div>
          {onCancel && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onCancel();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-white/25 hover:bg-white/35 text-sm font-bold cursor-pointer"
            >
              返回大厅
            </button>
          )}
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* 1. Theme Picker */}
          <div className="space-y-2.5">
            <label className="text-sm font-black text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-pink-500" />
              第一步：选择卡牌主题
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {THEME_LIST.map((item) => {
                const selected = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setTheme(item.id);
                    }}
                    className={`relative rounded-2xl p-3 text-left border-2 transition cursor-pointer flex sm:flex-col items-center sm:items-center gap-3 sm:gap-2 ${
                      selected
                        ? 'border-pink-500 bg-pink-50/80 shadow-md scale-[1.02]'
                        : 'border-slate-200 bg-slate-50/70 hover:border-pink-300'
                    }`}
                  >
                    {selected && (
                      <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-pink-500 text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                    <div className="w-14 h-20 sm:w-16 sm:h-22 shrink-0 rounded-lg shadow-sm">
                      <CardBackSvg theme={item.id} />
                    </div>
                    <div className="sm:text-center">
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
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setMode('ai');
                  }}
                  className={`p-3 rounded-2xl border-2 font-bold text-sm flex flex-col items-center gap-1 cursor-pointer transition ${
                    mode === 'ai'
                      ? 'border-sky-500 bg-sky-50 text-sky-800'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <Bot className="w-5 h-5" />
                  <span>人机对战</span>
                  <span className="text-[11px] font-normal opacity-75">和可爱 AI 玩</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setMode('local2p');
                  }}
                  className={`p-3 rounded-2xl border-2 font-bold text-sm flex flex-col items-center gap-1 cursor-pointer transition ${
                    mode === 'local2p'
                      ? 'border-rose-500 bg-rose-50 text-rose-800'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <Users className="w-5 h-5" />
                  <span>双人亲子</span>
                  <span className="text-[11px] font-normal opacity-75">同屏轮流按</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-black text-slate-700 block">
                {mode === 'ai' ? '第三步：参与人数' : '第三步：对局节奏'}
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
                      className={`py-3.5 rounded-2xl border-2 font-black text-sm cursor-pointer transition ${
                        playerCount === cnt
                          ? 'border-amber-500 bg-amber-50 text-amber-800'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {cnt} 人局
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-200 text-xs text-rose-800 leading-relaxed">
                  👨‍👧 双人同屏模式：上方为 2 号玩家（爸爸/妈妈），下方为 1 号玩家（{initialConfig.playerName}），轮流点击各自按钮出牌！
                </div>
              )}
            </div>
          </div>

          {/* 3. Pace & Magic Jokers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-slate-800 flex items-center gap-1">
                  <Zap className="w-4 h-4 text-amber-500" />
                  对局节奏
                </div>
                <div className="text-[11px] text-slate-500">
                  {rulePreset === 'quick' ? '3-5 分钟欢乐快局（推荐）' : '经典完整局（收光对手全部牌）'}
                </div>
              </div>
              <div className="flex rounded-xl bg-slate-200 p-1 text-xs font-bold shrink-0">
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
              className={`rounded-2xl border p-3 flex items-center justify-between gap-2 text-left cursor-pointer transition ${
                includeJokers
                  ? 'bg-purple-50 border-purple-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div>
                <div className="text-sm font-bold text-slate-800">🃏 加入魔法大小王</div>
                <div className="text-[11px] text-slate-500">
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
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 hover:from-pink-400 hover:to-amber-400 text-white font-black text-lg shadow-lg flex items-center justify-center gap-2 cursor-pointer transition active:scale-98"
          >
            <Play className="w-6 h-6 fill-current" />
            发牌！开始纸牌拖拉机
          </button>
        </div>
      </div>
    </div>
  );
};
