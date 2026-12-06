import React from 'react';
import { BookOpen, X } from 'lucide-react';
import type { CardThemeId } from '../../core/types';
import { PlayingCard } from './PlayingCard';

interface TractorRulesModalProps {
  open: boolean;
  theme: CardThemeId;
  onClose: () => void;
}

export const TractorRulesModal: React.FC<TractorRulesModalProps> = ({ open, theme, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="animate-pop-in w-full max-w-lg rounded-3xl bg-white shadow-2xl border-4 border-pink-300 overflow-hidden">
        <div className="bg-gradient-to-r from-pink-500 to-rose-400 px-5 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6" />
            <h2 className="text-lg font-black">纸牌拖拉机怎么玩？</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/25 hover:bg-white/35 flex items-center justify-center cursor-pointer"
            aria-label="关闭规则"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-slate-700">
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 space-y-1.5">
            <h3 className="font-black text-rose-600">第 1 步：选牌出击，排成竖排接龙 🚂</h3>
            <p className="text-sm leading-relaxed">
              <strong>三选一策略模式</strong>：亮出 3 张手牌，观察右侧接龙牌列，挑最划算的 1 张打出（也可以攒住大小王等牌多再通吃）；<strong>正常盲翻模式</strong>：直接翻出顶部第 1 张牌。
            </p>
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2.5">
            <h3 className="font-black text-amber-700">第 2 步：遇到相同数字，一口气收走！🌟</h3>
            <p className="text-sm leading-relaxed">
              只要你打出的牌，和前面轨道里某张牌的<strong>数字或字母相同</strong>（不用管花色），就能把这两张牌和中间夹着的所有牌一起收进自己的牌堆！
            </p>
            <div className="flex items-center justify-center gap-1.5 py-2 overflow-x-auto">
              <PlayingCard
                size="sm"
                theme={theme}
                card={{ id: 'demo-1', deckIndex: 1, suit: 'clubs', rank: 3, rankLabel: '3', isJoker: false }}
              />
              <PlayingCard
                size="sm"
                theme={theme}
                highlighted
                card={{ id: 'demo-2', deckIndex: 1, suit: 'hearts', rank: 7, rankLabel: '7', isJoker: false }}
              />
              <PlayingCard
                size="sm"
                theme={theme}
                highlighted
                card={{ id: 'demo-3', deckIndex: 1, suit: 'spades', rank: 12, rankLabel: 'Q', isJoker: false }}
              />
              <PlayingCard
                size="sm"
                theme={theme}
                highlighted
                card={{ id: 'demo-4', deckIndex: 1, suit: 'diamonds', rank: 7, rankLabel: '7', isJoker: false }}
              />
            </div>
            <p className="text-xs text-center font-bold text-amber-800">
              👆 例子：打出「7」后，发光的「7、Q、7」共 3 张牌全部归你！
            </p>
          </div>

          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-1.5">
            <h3 className="font-black text-sky-700">第 3 步：谁的牌多谁就赢！👑</h3>
            <p className="text-sm leading-relaxed">
              手牌出光的玩家会被淘汰；在「欢乐快局」里，率先攒够目标张数或回合结束时手牌最多的小朋友赢得大胜利，还能获得星星和贴纸哦！
            </p>
            <p className="text-xs text-sky-700/80">
              小彩蛋：如果开启了「魔法大小王」，打出大王或小王可以直接把桌上全部纸牌统统收走！
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black text-base shadow-md cursor-pointer active:scale-98 transition"
          >
            我学会啦，开始玩！
          </button>
        </div>
      </div>
    </div>
  );
};
