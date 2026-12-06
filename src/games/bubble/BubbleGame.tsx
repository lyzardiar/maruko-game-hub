import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  RefreshCw,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { StickerBadge } from '../../core/types';
import { soundEngine } from '../../core/sound';
import {
  BUBBLE_EVEN_COLS,
  BUBBLE_MAX_ROWS,
  BUBBLE_PALETTE,
  countRemainingBubbles,
  createInitialBubbleGrid,
  findFloatingBubbles,
  findNearestEmptyCell,
  findPopCluster,
  getBubbleCenter,
  getColsForRow,
  pickNextShooterColor,
  type BubbleColor,
  type BubbleGrid,
} from './engine';

interface BubbleGameProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  onFinishReward: (input: {
    earnedStars: number;
    won?: boolean;
    stickerId?: string;
  }) => { newlyUnlocked: StickerBadge[]; earnedStars: number };
}

interface ActiveShot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: BubbleColor;
}

interface PopParticle {
  x: number;
  y: number;
  color: string;
  radius: number;
  alpha: number;
}

interface FallingBubble {
  x: number;
  y: number;
  vy: number;
  color: BubbleColor;
}

interface FloatingScoreText {
  x: number;
  y: number;
  text: string;
  alpha: number;
}

const CANVAS_W = 360;
const CANVAS_H = 540;
const PAD_X = 12;
const PAD_Y = 12;
const RADIUS = (CANVAS_W - PAD_X * 2) / (BUBBLE_EVEN_COLS * 2); // 21px
const SHOOTER_X = CANVAS_W / 2;
const SHOOTER_Y = CANVAS_H - 42;
const DANGER_Y = PAD_Y + RADIUS + (BUBBLE_MAX_ROWS - 1) * RADIUS * Math.sqrt(3);

function drawGlossyBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: BubbleColor,
  alpha = 1
): void {
  const pal = BUBBLE_PALETTE[color];
  ctx.save();
  ctx.globalAlpha = alpha;

  const grad = ctx.createRadialGradient(x - r * 0.32, y - r * 0.35, r * 0.15, x, y, r);
  if (color === 'rainbow') {
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.45, '#f472b6');
    grad.addColorStop(0.75, '#38bdf8');
    grad.addColorStop(1, '#6366f1');
  } else {
    grad.addColorStop(0, pal.light);
    grad.addColorStop(0.55, pal.main);
    grad.addColorStop(1, pal.dark);
  }

  ctx.beginPath();
  ctx.arc(x, y, r - 1, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.stroke();

  // Specular highlight dot
  ctx.beginPath();
  ctx.ellipse(x - r * 0.3, y - r * 0.32, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fill();

  if (color === 'rainbow') {
    ctx.font = `${Math.round(r * 0.95)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', x, y + 1);
  }

  ctx.restore();
}

export const BubbleGame: React.FC<BubbleGameProps> = ({
  soundEnabled,
  onToggleSound,
  onExit,
  onFinishReward,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [currentColor, setCurrentColor] = useState<BubbleColor>('pink');
  const [nextColor, setNextColor] = useState<BubbleColor>('blue');
  const [rewardInfo, setRewardInfo] = useState<{
    earnedStars: number;
    newlyUnlocked: StickerBadge[];
  } | null>(null);

  // Mutable simulation refs for smooth 60fps loop
  const gridRef = useRef<BubbleGrid>(createInitialBubbleGrid(5, 1));
  const shotRef = useRef<ActiveShot | null>(null);
  const aimAngleRef = useRef<number>(-Math.PI / 2);
  const aimingRef = useRef<boolean>(false);
  const currentColorRef = useRef<BubbleColor>('pink');
  const nextColorRef = useRef<BubbleColor>('blue');
  const scoreRef = useRef<number>(0);
  const statusRef = useRef<'playing' | 'won' | 'lost'>('playing');
  const particlesRef = useRef<PopParticle[]>([]);
  const fallingRef = useRef<FallingBubble[]>([]);
  const scoreTextsRef = useRef<FloatingScoreText[]>([]);
  const rewardRecordedRef = useRef<boolean>(false);

  const initLevel = useCallback((lvl: number, keepScore = false) => {
    const newGrid = createInitialBubbleGrid(Math.min(7, 4 + lvl), lvl);
    gridRef.current = newGrid;
    shotRef.current = null;
    particlesRef.current = [];
    fallingRef.current = [];
    scoreTextsRef.current = [];
    aimAngleRef.current = -Math.PI / 2;

    const c1 = pickNextShooterColor(newGrid);
    const c2 = pickNextShooterColor(newGrid);
    currentColorRef.current = c1;
    nextColorRef.current = c2;
    setCurrentColor(c1);
    setNextColor(c2);

    if (!keepScore) {
      scoreRef.current = 0;
      setScore(0);
    }
    statusRef.current = 'playing';
    setStatus('playing');
    setLevel(lvl);
    setRewardInfo(null);
    rewardRecordedRef.current = false;
  }, []);

  useEffect(() => {
    initLevel(1, false);
  }, [initLevel]);

  const swapBubbles = () => {
    if (shotRef.current || statusRef.current !== 'playing') return;
    soundEngine.playClick();
    const tmp = currentColorRef.current;
    currentColorRef.current = nextColorRef.current;
    nextColorRef.current = tmp;
    setCurrentColor(currentColorRef.current);
    setNextColor(nextColorRef.current);
  };

  const finishRound = useCallback(
    (result: 'won' | 'lost') => {
      if (statusRef.current !== 'playing') return;
      statusRef.current = result;
      setStatus(result);

      if (result === 'won') {
        soundEngine.playWin();
        void confetti({ particleCount: 110, spread: 85, origin: { y: 0.55 } });
      }

      if (!rewardRecordedRef.current) {
        rewardRecordedRef.current = true;
        const earnedStars = result === 'won' ? 3 : scoreRef.current >= 200 ? 2 : 1;
        const reward = onFinishReward({
          earnedStars,
          won: result === 'won',
          stickerId: scoreRef.current >= 300 || result === 'won' ? 'bubble-shooter' : undefined,
        });
        setRewardInfo(reward);
      }
    },
    [onFinishReward]
  );

  const settleShot = useCallback(
    (shot: ActiveShot) => {
      const grid = gridRef.current;
      const cell = findNearestEmptyCell(grid, shot.x, shot.y, RADIUS, PAD_X, PAD_Y);
      grid[cell.row][cell.col] = shot.color;
      shotRef.current = null;

      // Check 3+ pop cluster
      const popped = findPopCluster(grid, cell.row, cell.col);
      if (popped.length > 0) {
        soundEngine.playPop(popped.length);
        for (const p of popped) {
          const color = grid[p.row][p.col] ?? 'pink';
          const center = getBubbleCenter(p.row, p.col, RADIUS, PAD_X, PAD_Y);
          particlesRef.current.push({
            x: center.x,
            y: center.y,
            color: BUBBLE_PALETTE[color].main,
            radius: RADIUS * 0.6,
            alpha: 1,
          });
          grid[p.row][p.col] = null;
        }

        const popPoints = popped.length * 15;
        scoreRef.current += popPoints;

        const landedCenter = getBubbleCenter(cell.row, cell.col, RADIUS, PAD_X, PAD_Y);
        scoreTextsRef.current.push({
          x: landedCenter.x,
          y: landedCenter.y,
          text: `+${popPoints}`,
          alpha: 1,
        });

        // Drop floating unanchored bubbles!
        const floating = findFloatingBubbles(grid);
        if (floating.length > 0) {
          const dropBonus = floating.length * 25;
          scoreRef.current += dropBonus;
          for (const f of floating) {
            const color = grid[f.row][f.col]!;
            const center = getBubbleCenter(f.row, f.col, RADIUS, PAD_X, PAD_Y);
            fallingRef.current.push({ x: center.x, y: center.y, vy: 1.5, color });
            grid[f.row][f.col] = null;
          }
          scoreTextsRef.current.push({
            x: CANVAS_W / 2,
            y: CANVAS_H * 0.42,
            text: `掉落奖励 +${dropBonus}!`,
            alpha: 1,
          });
        }
        setScore(scoreRef.current);
      } else {
        soundEngine.playDrop();
      }

      // Check win / lose
      if (countRemainingBubbles(grid) === 0) {
        finishRound('won');
        return;
      }

      const dangerRow = BUBBLE_MAX_ROWS - 1;
      for (let c = 0; c < getColsForRow(dangerRow); c += 1) {
        if (grid[dangerRow][c] !== null) {
          finishRound('lost');
          return;
        }
      }

      // Advance shooter queue
      currentColorRef.current = nextColorRef.current;
      nextColorRef.current = pickNextShooterColor(grid);
      setCurrentColor(currentColorRef.current);
      setNextColor(nextColorRef.current);
    },
    [finishRound]
  );

  // Main 60fps animation loop
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      // 1. Update projectile physics (2 substeps for crisp collision)
      const shot = shotRef.current;
      if (shot && statusRef.current === 'playing') {
        const substeps = 2;
        for (let s = 0; s < substeps; s += 1) {
          shot.x += shot.vx / substeps;
          shot.y += shot.vy / substeps;

          // Wall bounce
          if (shot.x <= PAD_X + RADIUS) {
            shot.x = PAD_X + RADIUS;
            shot.vx = Math.abs(shot.vx);
          } else if (shot.x >= CANVAS_W - PAD_X - RADIUS) {
            shot.x = CANVAS_W - PAD_X - RADIUS;
            shot.vx = -Math.abs(shot.vx);
          }

          // Ceiling collision
          let collided = shot.y <= PAD_Y + RADIUS;
          if (!collided) {
            const grid = gridRef.current;
            const hitDistSq = (RADIUS * 1.88) ** 2;
            outer: for (let r = 0; r < BUBBLE_MAX_ROWS; r += 1) {
              for (let c = 0; c < getColsForRow(r); c += 1) {
                if (grid[r][c] === null) continue;
                const center = getBubbleCenter(r, c, RADIUS, PAD_X, PAD_Y);
                const dx = shot.x - center.x;
                const dy = shot.y - center.y;
                if (dx * dx + dy * dy <= hitDistSq) {
                  collided = true;
                  break outer;
                }
              }
            }
          }

          if (collided) {
            settleShot(shot);
            break;
          }
        }
      }

      // 2. Render background
      const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      bgGrad.addColorStop(0, '#0f2f46');
      bgGrad.addColorStop(0.6, '#134e5e');
      bgGrad.addColorStop(1, '#0c273a');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Danger dashed line
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.45)';
      ctx.setLineDash([7, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, DANGER_Y);
      ctx.lineTo(CANVAS_W - 10, DANGER_Y);
      ctx.stroke();
      ctx.restore();

      // 3. Draw grid bubbles
      const grid = gridRef.current;
      for (let r = 0; r < BUBBLE_MAX_ROWS; r += 1) {
        for (let c = 0; c < getColsForRow(r); c += 1) {
          const val = grid[r][c];
          if (!val) continue;
          const center = getBubbleCenter(r, c, RADIUS, PAD_X, PAD_Y);
          drawGlossyBubble(ctx, center.x, center.y, RADIUS, val);
        }
      }

      // 4. Draw dotted aiming trajectory with wall bounce
      if (!shotRef.current && statusRef.current === 'playing') {
        ctx.save();
        let px = SHOOTER_X;
        let py = SHOOTER_Y;
        let dx = Math.cos(aimAngleRef.current) * 11;
        let dy = Math.sin(aimAngleRef.current) * 11;

        for (let i = 0; i < 36; i += 1) {
          px += dx;
          py += dy;
          if (px <= PAD_X + RADIUS) {
            px = PAD_X + RADIUS;
            dx = Math.abs(dx);
          } else if (px >= CANVAS_W - PAD_X - RADIUS) {
            px = CANVAS_W - PAD_X - RADIUS;
            dx = -Math.abs(dx);
          }
          if (py <= PAD_Y + RADIUS) break;

          // Stop preview line if near an existing bubble
          let nearBubble = false;
          for (let r = 0; r < BUBBLE_MAX_ROWS && !nearBubble; r += 1) {
            for (let c = 0; c < getColsForRow(r); c += 1) {
              if (!grid[r][c]) continue;
              const center = getBubbleCenter(r, c, RADIUS, PAD_X, PAD_Y);
              if ((px - center.x) ** 2 + (py - center.y) ** 2 <= (RADIUS * 1.8) ** 2) {
                nearBubble = true;
                break;
              }
            }
          }
          if (nearBubble) break;

          ctx.beginPath();
          ctx.arc(px, py, i % 2 === 0 ? 3.2 : 2.2, 0, Math.PI * 2);
          ctx.fillStyle = aimingRef.current
            ? 'rgba(254, 240, 138, 0.88)'
            : 'rgba(255, 255, 255, 0.42)';
          ctx.fill();
        }
        ctx.restore();
      }

      // 5. Draw launcher base + current bubble
      ctx.save();
      ctx.beginPath();
      ctx.arc(SHOOTER_X, SHOOTER_Y, RADIUS + 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      if (shotRef.current) {
        drawGlossyBubble(ctx, shotRef.current.x, shotRef.current.y, RADIUS, shotRef.current.color);
      } else if (statusRef.current === 'playing') {
        drawGlossyBubble(ctx, SHOOTER_X, SHOOTER_Y, RADIUS, currentColorRef.current);
      }

      // 6. Animate popping rings
      particlesRef.current = particlesRef.current.filter((p) => p.alpha > 0.04);
      for (const p of particlesRef.current) {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
        p.radius += 2.2;
        p.alpha -= 0.06;
      }

      // 7. Animate falling floating bubbles
      fallingRef.current = fallingRef.current.filter((f) => f.y < CANVAS_H + 30);
      for (const f of fallingRef.current) {
        drawGlossyBubble(ctx, f.x, f.y, RADIUS * 0.92, f.color, 0.9);
        f.y += f.vy;
        f.vy += 0.45;
      }

      // 8. Animate floating score texts
      scoreTextsRef.current = scoreTextsRef.current.filter((t) => t.alpha > 0.04);
      for (const t of scoreTextsRef.current) {
        ctx.save();
        ctx.globalAlpha = t.alpha;
        ctx.font = '900 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillText(t.text, t.x, t.y);
        ctx.restore();
        t.y -= 1.2;
        t.alpha -= 0.024;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [settleShot]);

  const updateAimFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    const angle = Math.atan2(y - SHOOTER_Y, x - SHOOTER_X);
    // Clamp upward shooting angle between -168 deg and -12 deg
    const clamped = Math.max(-Math.PI + 0.2, Math.min(-0.2, angle));
    aimAngleRef.current = clamped;
  };

  const fireBubble = () => {
    if (shotRef.current || statusRef.current !== 'playing') return;
    soundEngine.playShoot();
    const speed = 13.5;
    shotRef.current = {
      x: SHOOTER_X,
      y: SHOOTER_Y,
      vx: Math.cos(aimAngleRef.current) * speed,
      vy: Math.sin(aimAngleRef.current) * speed,
      color: currentColorRef.current,
    };
  };

  return (
    <div className="h-[100dvh] w-full bg-gradient-to-br from-[#0c273a] via-[#134e5e] to-[#0b2333] text-white flex flex-col overflow-hidden">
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
          <span className="font-black text-sm">🫧 彩虹泡泡龙</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-xl bg-black/35 border border-cyan-300/30 text-xs font-black text-amber-200">
            第 {level} 关 · 得分 {score}
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              initLevel(1, false);
            }}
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

      {/* Canvas Arena */}
      <main className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-3 gap-2 overflow-hidden">
        <div className="relative h-full max-h-[580px] aspect-[2/3] rounded-3xl overflow-hidden border-2 border-cyan-200/45 shadow-2xl">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            onPointerDown={(e) => {
              aimingRef.current = true;
              updateAimFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              updateAimFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              updateAimFromPointer(e.clientX, e.clientY);
              aimingRef.current = false;
              fireBubble();
            }}
            className="w-full h-full touch-none cursor-crosshair block"
          />
        </div>
      </main>

      {/* Bottom Compact Shooter Control Strip */}
      <footer className="shrink-0 px-3 pb-3 pt-1 max-w-sm w-full mx-auto flex items-center justify-between gap-3">
        <div className="text-xs font-bold text-cyan-100/85">
          👆 按住屏幕拖动瞄准，松手发射！
        </div>
        <button
          type="button"
          onClick={swapBubbles}
          className="btn-3d shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 border-b-4 text-xs font-black cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>换下一个</span>
          <span
            className="w-5 h-5 rounded-full border-2 border-white inline-flex items-center justify-center text-[10px]"
            style={{ background: BUBBLE_PALETTE[nextColor].main }}
            title={currentColor}
          >
            {nextColor === 'rainbow' ? '★' : ''}
          </span>
        </button>
      </footer>

      {/* Win / Lose Overlay */}
      {status !== 'playing' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4">
          <div className="animate-pop-in w-full max-w-sm rounded-[2rem] bg-white text-slate-800 border-4 border-amber-300 overflow-hidden text-center shadow-2xl">
            <div className="bg-gradient-to-r from-cyan-500 to-emerald-500 p-5 text-white">
              <Trophy className="w-12 h-12 mx-auto text-yellow-200 mb-1" />
              <h2 className="text-2xl font-black">
                {status === 'won' ? `第 ${level} 关清空啦！🎉` : '泡泡到底线啦！'}
              </h2>
              <p className="text-sm text-white/95 mt-1">当前得分：{score} 分</p>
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
                {status === 'won' ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      initLevel(level + 1, true);
                    }}
                    className="btn-3d py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-black border-b-4 border-emerald-700 cursor-pointer"
                  >
                    下一关 🚀
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      initLevel(level, false);
                    }}
                    className="btn-3d py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-black border-b-4 border-emerald-700 cursor-pointer"
                  >
                    再挑战一次
                  </button>
                )}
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
