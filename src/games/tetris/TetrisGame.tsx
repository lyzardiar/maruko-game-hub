import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronsDown,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { StickerBadge } from '../../core/types';
import { soundEngine } from '../../core/sound';
import {
  BOARD_COLS,
  BOARD_ROWS,
  TETROMINO_COLORS,
  TETROMINO_SHAPES,
  createInitialTetrisState,
  getDropIntervalMs,
  getGhostRow,
  hardDrop,
  movePiece,
  rotatePiece,
  stepDown,
  type TetrisSpeed,
  type TetrisState,
  type TetrominoType,
} from './engine';

interface TetrisGameProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  onFinishReward: (input: {
    earnedStars: number;
    won?: boolean;
    stickerId?: string;
  }) => { newlyUnlocked: StickerBadge[]; earnedStars: number };
}

const SPEED_OPTIONS: Array<{ id: TetrisSpeed; label: string }> = [
  { id: 'slow', label: '🐢 慢速' },
  { id: 'normal', label: '🐇 标准' },
  { id: 'fast', label: '🚀 极速' },
];

const HIGH_SCORE_KEY = 'maruko_tetris_highscore_v1';

function loadBestScore(): number {
  try {
    return Number(localStorage.getItem(HIGH_SCORE_KEY) || '0') || 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number): void {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(score));
  } catch {
    // ignore
  }
}

export const TetrisGame: React.FC<TetrisGameProps> = ({
  soundEnabled,
  onToggleSound,
  onExit,
  onFinishReward,
}) => {
  const [speed, setSpeed] = useState<TetrisSpeed>('slow');
  const [state, setState] = useState<TetrisState>(() => createInitialTetrisState('slow'));
  const [paused, setPaused] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => loadBestScore());
  const [rewardInfo, setRewardInfo] = useState<{
    earnedStars: number;
    newlyUnlocked: StickerBadge[];
  } | null>(null);

  const rewardRecordedRef = useRef(false);

  const restart = useCallback((nextSpeed: TetrisSpeed) => {
    soundEngine.playClick();
    setSpeed(nextSpeed);
    setState(createInitialTetrisState(nextSpeed));
    setPaused(false);
    setRewardInfo(null);
    rewardRecordedRef.current = false;
  }, []);

  // Update high score live
  useEffect(() => {
    if (state.score > bestScore) {
      setBestScore(state.score);
      saveBestScore(state.score);
    }
  }, [state.score, bestScore]);

  // Line clear sound + mini confetti
  useEffect(() => {
    if (state.lastClearedLines > 0) {
      soundEngine.playLineClear(state.lastClearedLines);
      if (state.lastClearedLines >= 2) {
        void confetti({
          particleCount: state.lastClearedLines * 24,
          spread: 70,
          origin: { y: 0.55 },
        });
      }
    }
  }, [state.lastClearedLines, state.score]);

  // Record reward on game over
  useEffect(() => {
    if (!state.gameOver || rewardRecordedRef.current) return;
    rewardRecordedRef.current = true;
    soundEngine.playWin();
    const earnedStars = state.lines >= 8 ? 3 : state.lines >= 3 ? 2 : 1;
    const reward = onFinishReward({
      earnedStars,
      won: state.lines >= 5,
      stickerId: state.lines >= 5 ? 'tetris-builder' : undefined,
    });
    setRewardInfo(reward);
  }, [state.gameOver, state.lines, onFinishReward]);

  // Gravity loop
  useEffect(() => {
    if (paused || state.gameOver) return;
    const ms = getDropIntervalMs(speed, state.level);
    const id = window.setInterval(() => {
      setState((prev) => {
        const { next, locked } = stepDown(prev);
        if (locked) soundEngine.playDrop();
        return next;
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [paused, state.gameOver, speed, state.level]);

  const doMove = useCallback((dRow: number, dCol: number) => {
    if (paused) return;
    soundEngine.playMove();
    setState((prev) => movePiece(prev, dRow, dCol));
  }, [paused]);

  const doRotate = useCallback(() => {
    if (paused) return;
    soundEngine.playRotate();
    setState((prev) => rotatePiece(prev));
  }, [paused]);

  const doHardDrop = useCallback(() => {
    if (paused) return;
    soundEngine.playDrop();
    setState((prev) => hardDrop(prev));
  }, [paused]);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (state.gameOver) return;
      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setPaused((p) => !p);
        return;
      }
      if (paused) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        doMove(0, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        doMove(0, 1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        doMove(1, 0);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        doRotate();
      } else if (e.code === 'Space') {
        e.preventDefault();
        doHardDrop();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paused, state.gameOver, doMove, doRotate, doHardDrop]);

  // Compose display grid (board + ghost + active piece)
  const ghostRow = getGhostRow(state.board, state.active);
  const displayGrid: Array<Array<{ type: TetrominoType | null; isGhost?: boolean }>> =
    state.board.map((row) => row.map((cell) => ({ type: cell })));

  // Paint ghost first
  for (let r = 0; r < state.active.matrix.length; r += 1) {
    for (let c = 0; c < state.active.matrix[r].length; c += 1) {
      if (!state.active.matrix[r][c]) continue;
      const br = ghostRow + r;
      const bc = state.active.col + c;
      if (br >= 0 && br < BOARD_ROWS && bc >= 0 && bc < BOARD_COLS && !displayGrid[br][bc].type) {
        displayGrid[br][bc] = { type: state.active.type, isGhost: true };
      }
    }
  }
  // Paint active piece on top
  for (let r = 0; r < state.active.matrix.length; r += 1) {
    for (let c = 0; c < state.active.matrix[r].length; c += 1) {
      if (!state.active.matrix[r][c]) continue;
      const br = state.active.row + r;
      const bc = state.active.col + c;
      if (br >= 0 && br < BOARD_ROWS && bc >= 0 && bc < BOARD_COLS) {
        displayGrid[br][bc] = { type: state.active.type, isGhost: false };
      }
    }
  }

  const nextShape = TETROMINO_SHAPES[state.nextType];
  const nextColor = TETROMINO_COLORS[state.nextType];

  return (
    <div className="h-[100dvh] w-full bg-gradient-to-br from-[#231942] via-[#342663] to-[#1a1438] text-white flex flex-col overflow-hidden">
      {/* Compact Header */}
      <header className="shrink-0 h-12 px-3 sm:px-4 bg-black/30 border-b border-white/15 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onExit();
            }}
            className="btn-3d inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 font-black text-xs border border-white/20 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>大厅</span>
          </button>
          <span className="font-black text-sm hidden sm:inline">🧱 糖果俄罗斯方块</span>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-0.5 bg-black/35 p-0.5 rounded-xl border border-white/15">
          {SPEED_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => restart(opt.id)}
              className={`px-2 py-1 rounded-lg text-[11px] font-black cursor-pointer transition ${
                speed === opt.id ? 'bg-amber-300 text-slate-950' : 'text-white/75 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPaused((p) => !p);
            }}
            className="btn-3d w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            aria-label={paused ? '继续' : '暂停'}
          >
            {paused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => restart(speed)}
            className="btn-3d w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            aria-label="重新开始"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            className="btn-3d w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            aria-label="开关音效"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 opacity-60" />}
          </button>
        </div>
      </header>

      {/* Main Playfield + Side Info */}
      <main className="flex-1 min-h-0 max-w-3xl w-full mx-auto px-3 py-2.5 flex items-center justify-center gap-3 sm:gap-5 overflow-hidden">
        {/* 10x20 Glossy Board */}
        <div
          className="relative h-full max-h-[560px] aspect-[1/2] rounded-2xl bg-[#140e29] border-2 border-violet-300/40 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.5)] grid gap-[2px]"
          style={{
            gridTemplateColumns: `repeat(${BOARD_COLS}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${BOARD_ROWS}, minmax(0, 1fr))`,
          }}
        >
          {displayGrid.map((row, rIdx) =>
            row.map((cell, cIdx) => {
              if (!cell.type) {
                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    className="rounded-[4px] bg-white/[0.04] border border-white/[0.03]"
                  />
                );
              }
              const palette = TETROMINO_COLORS[cell.type];
              if (cell.isGhost) {
                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    className={`rounded-[5px] border-2 border-dashed ${palette.border} opacity-45`}
                  />
                );
              }
              return (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className={`rounded-[5px] ${palette.fill} border-t-2 border-l-2 ${palette.border} shadow-inner`}
                />
              );
            })
          )}

          {paused && !state.gameOver && (
            <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs rounded-2xl flex flex-col items-center justify-center gap-3 z-20">
              <div className="text-2xl font-black text-amber-200">已暂停 ⏸️</div>
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="btn-3d px-6 py-2.5 rounded-2xl bg-amber-300 text-slate-950 font-black border-b-4 border-amber-600 cursor-pointer"
              >
                继续玩
              </button>
            </div>
          )}
        </div>

        {/* Right Info Stack */}
        <aside className="w-28 sm:w-40 flex flex-col gap-2.5 shrink-0">
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3 text-center">
            <div className="text-[11px] font-bold text-violet-200 mb-2">下一个</div>
            <div className="flex items-center justify-center min-h-[58px]">
              <div
                className="grid gap-1"
                style={{ gridTemplateColumns: `repeat(${nextShape[0].length}, 14px)` }}
              >
                {nextShape.flatMap((row, r) =>
                  row.map((val, c) => (
                    <div
                      key={`${r}-${c}`}
                      className={`w-3.5 h-3.5 rounded-[3px] ${
                        val ? `${nextColor.fill} border-t border-l ${nextColor.border}` : 'opacity-0'
                      }`}
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 p-3 space-y-2 text-center">
            <div>
              <div className="text-[10px] font-bold text-violet-200">得分</div>
              <div className="text-xl sm:text-2xl font-black text-amber-300">{state.score}</div>
            </div>
            <div className="h-px bg-white/10" />
            <div className="grid grid-cols-2 gap-1">
              <div>
                <div className="text-[10px] text-violet-200">消行</div>
                <div className="text-base font-black">{state.lines}</div>
              </div>
              <div>
                <div className="text-[10px] text-violet-200">等级</div>
                <div className="text-base font-black">Lv.{state.level}</div>
              </div>
            </div>
            <div className="h-px bg-white/10" />
            <div>
              <div className="text-[10px] text-violet-200">最高分</div>
              <div className="text-sm font-black text-pink-200">🏆 {bestScore}</div>
            </div>
          </div>

          <div className="hidden sm:block rounded-2xl bg-black/25 border border-white/10 p-2.5 text-[11px] text-violet-100/80 space-y-1">
            <div>← → 左右移动</div>
            <div>↑ 旋转方块</div>
            <div>↓ 加速下落</div>
            <div>空格 瞬间落底</div>
          </div>
        </aside>
      </main>

      {/* Bottom Touch Gamepad Controls */}
      <footer className="shrink-0 px-3 pb-3 pt-1 max-w-md w-full mx-auto">
        <div className="grid grid-cols-5 gap-2">
          <button
            type="button"
            onClick={() => doMove(0, -1)}
            className="btn-3d py-3.5 rounded-2xl bg-white/18 hover:bg-white/25 border border-white/20 border-b-4 flex items-center justify-center cursor-pointer"
            aria-label="左移"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={() => doMove(1, 0)}
            className="btn-3d py-3.5 rounded-2xl bg-white/18 hover:bg-white/25 border border-white/20 border-b-4 flex items-center justify-center cursor-pointer"
            aria-label="下移"
          >
            <ArrowDown className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={() => doMove(0, 1)}
            className="btn-3d py-3.5 rounded-2xl bg-white/18 hover:bg-white/25 border border-white/20 border-b-4 flex items-center justify-center cursor-pointer"
            aria-label="右移"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={doRotate}
            className="btn-3d py-3.5 rounded-2xl bg-gradient-to-b from-amber-300 to-orange-400 text-slate-950 border-b-4 border-orange-700 font-black flex items-center justify-center cursor-pointer"
            aria-label="旋转"
          >
            <RotateCw className="w-6 h-6 stroke-[2.5]" />
          </button>
          <button
            type="button"
            onClick={doHardDrop}
            className="btn-3d py-3.5 rounded-2xl bg-gradient-to-b from-pink-400 to-rose-500 text-white border-b-4 border-rose-800 font-black flex items-center justify-center cursor-pointer"
            aria-label="瞬间落底"
          >
            <ChevronsDown className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>
      </footer>

      {/* Game Over Modal */}
      {state.gameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4">
          <div className="animate-pop-in w-full max-w-sm rounded-[2rem] bg-white text-slate-800 border-4 border-amber-300 overflow-hidden text-center shadow-2xl">
            <div className="bg-gradient-to-r from-violet-500 to-pink-500 p-5 text-white">
              <Trophy className="w-12 h-12 mx-auto text-yellow-200 mb-1" />
              <h2 className="text-2xl font-black">方块搭建完成！</h2>
              <p className="text-sm text-white/90 mt-1">
                本局得分 {state.score} · 消除 {state.lines} 行
              </p>
            </div>
            <div className="p-5 space-y-4">
              {rewardInfo && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
                  <div className="font-black text-amber-700">
                    ⭐ 获得 +{rewardInfo.earnedStars} 颗快乐星星！
                  </div>
                  {rewardInfo.newlyUnlocked.map((b) => (
                    <div key={b.id} className="text-xs font-bold text-rose-600 mt-1">
                      解锁新贴纸：{b.emoji} {b.name}
                    </div>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => restart(speed)}
                  className="btn-3d py-3 rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-black border-b-4 border-indigo-800 cursor-pointer"
                >
                  再来一局
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="btn-3d py-3 rounded-2xl bg-slate-100 text-slate-700 font-black border-b-4 border-slate-300 cursor-pointer"
                >
                  返回大厅
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
