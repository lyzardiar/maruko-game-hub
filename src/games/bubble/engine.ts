export type BubbleColor = 'pink' | 'yellow' | 'blue' | 'green' | 'purple' | 'rainbow';
export type NormalBubbleColor = Exclude<BubbleColor, 'rainbow'>;
export type BubbleDifficulty = 'easy' | 'normal' | 'hard';
export type BubbleBoardSize = 'compact' | 'wide';

export interface BubbleCellPos {
  row: number;
  col: number;
}

export interface BubbleDifficultyConfig {
  id: BubbleDifficulty;
  label: string;
  emoji: string;
  colorCount: number;
  initialRows: number;
  clusterBias: number;
  rainbowChance: number;
  /** Non-popping shots before pushing a new ceiling row (null = never push) */
  shotsBeforeDrop: number | null;
}

export interface BubbleBoardConfig {
  id: BubbleBoardSize;
  label: string;
  emoji: string;
  evenCols: number;
  oddCols: number;
  maxRows: number;
  initialRowsByDifficulty: Record<BubbleDifficulty, number>;
  radius: number;
  padX: number;
  padY: number;
  canvasWidth: number;
  canvasHeight: number;
  shooterX: number;
  shooterY: number;
  dangerY: number;
}

export const BUBBLE_SHOT_SPEED = 14;
export const BUBBLE_SHOT_SUBSTEPS = 2;
export const WIDE_BOARD_MIN_VIEWPORT_WIDTH = 768;

function createBoardConfig(input: {
  id: BubbleBoardSize;
  label: string;
  emoji: string;
  evenCols: number;
  oddCols: number;
  maxRows: number;
  initialRowsByDifficulty: Record<BubbleDifficulty, number>;
  radius: number;
  padX: number;
  padY: number;
  shooterGap: number;
  bottomMargin: number;
}): BubbleBoardConfig {
  const canvasWidth = input.padX * 2 + input.evenCols * input.radius * 2;
  const dangerY = input.padY + input.radius + (input.maxRows - 1) * input.radius * Math.sqrt(3);
  const shooterY = Math.round(dangerY + input.shooterGap);
  const canvasHeight = shooterY + input.bottomMargin;
  return {
    id: input.id,
    label: input.label,
    emoji: input.emoji,
    evenCols: input.evenCols,
    oddCols: input.oddCols,
    maxRows: input.maxRows,
    initialRowsByDifficulty: input.initialRowsByDifficulty,
    radius: input.radius,
    padX: input.padX,
    padY: input.padY,
    canvasWidth,
    canvasHeight,
    shooterX: canvasWidth / 2,
    shooterY,
    dangerY,
  };
}

export const BUBBLE_BOARDS: Record<BubbleBoardSize, BubbleBoardConfig> = {
  compact: createBoardConfig({
    id: 'compact',
    label: '紧凑',
    emoji: '📱',
    evenCols: 9,
    oddCols: 8,
    maxRows: 13,
    initialRowsByDifficulty: {
      easy: 5,
      normal: 6,
      hard: 7,
    },
    radius: 20,
    padX: 12,
    padY: 12,
    shooterGap: 68,
    bottomMargin: 44,
  }),
  wide: createBoardConfig({
    id: 'wide',
    label: '宽屏',
    emoji: '🖥️',
    evenCols: 14,
    oddCols: 13,
    maxRows: 15,
    initialRowsByDifficulty: {
      easy: 6,
      normal: 7,
      hard: 8,
    },
    radius: 20,
    padX: 12,
    padY: 12,
    shooterGap: 72,
    bottomMargin: 44,
  }),
};

export function detectDefaultBoardSize(viewportWidth: number): BubbleBoardSize {
  return viewportWidth >= WIDE_BOARD_MIN_VIEWPORT_WIDTH ? 'wide' : 'compact';
}

export function getBubbleBoardConfig(boardSize: BubbleBoardSize = 'compact'): BubbleBoardConfig {
  return BUBBLE_BOARDS[boardSize];
}

export const BUBBLE_DIFFICULTIES: Record<BubbleDifficulty, BubbleDifficultyConfig> = {
  easy: {
    id: 'easy',
    label: '轻松',
    emoji: '🐣',
    colorCount: 4,
    initialRows: BUBBLE_BOARDS.compact.initialRowsByDifficulty.easy,
    clusterBias: 0.5,
    rainbowChance: 0.14,
    shotsBeforeDrop: null,
  },
  normal: {
    id: 'normal',
    label: '标准',
    emoji: '🐇',
    colorCount: 5,
    initialRows: BUBBLE_BOARDS.compact.initialRowsByDifficulty.normal,
    clusterBias: 0.4,
    rainbowChance: 0.09,
    shotsBeforeDrop: 6,
  },
  hard: {
    id: 'hard',
    label: '挑战',
    emoji: '🔥',
    colorCount: 5,
    initialRows: BUBBLE_BOARDS.compact.initialRowsByDifficulty.hard,
    clusterBias: 0.25,
    rainbowChance: 0.05,
    shotsBeforeDrop: 4,
  },
};

export const BUBBLE_EVEN_COLS = BUBBLE_BOARDS.compact.evenCols;
export const BUBBLE_ODD_COLS = BUBBLE_BOARDS.compact.oddCols;
export const BUBBLE_MAX_ROWS = BUBBLE_BOARDS.compact.maxRows;

export const NORMAL_COLORS: NormalBubbleColor[] = [
  'pink',
  'yellow',
  'blue',
  'green',
  'purple',
];

export const BUBBLE_PALETTE: Record<
  BubbleColor,
  { main: string; light: string; dark: string; emoji: string }
> = {
  pink: { main: '#fb7185', light: '#fecdd3', dark: '#be123c', emoji: '🌸' },
  yellow: { main: '#facc15', light: '#fef9c3', dark: '#b45309', emoji: '⭐' },
  blue: { main: '#38bdf8', light: '#e0f2fe', dark: '#0369a1', emoji: '💧' },
  green: { main: '#34d399', light: '#d1fae5', dark: '#047857', emoji: '🍀' },
  purple: { main: '#c084fc', light: '#f3e8ff', dark: '#7e22ce', emoji: '🍇' },
  rainbow: { main: '#f472b6', light: '#fef08a', dark: '#6366f1', emoji: '🌈' },
};

export type BubbleGrid = Array<Array<BubbleColor | null>>;

export function isOddRow(row: number, parityOffset = 0): boolean {
  return (row + parityOffset) % 2 === 1;
}

export function getColsForRow(
  row: number,
  parityOffset = 0,
  board: BubbleBoardConfig = BUBBLE_BOARDS.compact
): number {
  return isOddRow(row, parityOffset) ? board.oddCols : board.evenCols;
}

export function createEmptyBubbleGrid(
  parityOffset = 0,
  boardSize: BubbleBoardSize = 'compact'
): BubbleGrid {
  const board = BUBBLE_BOARDS[boardSize];
  return Array.from({ length: board.maxRows }, (_, r) =>
    Array.from({ length: getColsForRow(r, parityOffset, board) }, () => null)
  );
}

function inferBoardColsFromGrid(
  grid: BubbleGrid,
  parityOffset: number
): { evenCols: number; oddCols: number } {
  const row0Len = grid[0]?.length ?? BUBBLE_EVEN_COLS;
  const row1Len = grid[1]?.length ?? Math.max(1, row0Len - 1);
  if (isOddRow(0, parityOffset)) {
    return { evenCols: row1Len, oddCols: row0Len };
  }
  return { evenCols: row0Len, oddCols: row1Len };
}

function generateBubbleRow(
  cols: number,
  colorCount: number,
  clusterBias: number,
  rng: () => number
): Array<BubbleColor | null> {
  const activeColors = NORMAL_COLORS.slice(0, Math.min(NORMAL_COLORS.length, colorCount));
  const row: Array<BubbleColor | null> = Array.from({ length: cols }, () => null);
  for (let c = 0; c < cols; c += 1) {
    if (c > 0 && row[c - 1] && rng() < clusterBias) {
      row[c] = row[c - 1];
    } else {
      row[c] = activeColors[Math.floor(rng() * activeColors.length)];
    }
  }
  return row;
}

export function createInitialBubbleGrid(
  difficulty: BubbleDifficulty = 'easy',
  level = 1,
  rng: () => number = Math.random,
  boardSize: BubbleBoardSize = 'compact'
): { grid: BubbleGrid; parityOffset: number } {
  const cfg = BUBBLE_DIFFICULTIES[difficulty];
  const board = BUBBLE_BOARDS[boardSize];
  const parityOffset = 0;
  const grid = createEmptyBubbleGrid(parityOffset, boardSize);
  const baseRows = board.initialRowsByDifficulty[difficulty];
  const rowsToFill = Math.min(board.maxRows - 4, baseRows + Math.min(2, level - 1));
  const colorCount = Math.min(NORMAL_COLORS.length, cfg.colorCount + (level >= 3 ? 1 : 0));

  for (let r = 0; r < rowsToFill; r += 1) {
    grid[r] = generateBubbleRow(
      getColsForRow(r, parityOffset, board),
      colorCount,
      cfg.clusterBias,
      rng
    );
  }
  return { grid, parityOffset };
}

/**
 * Pushes a new row of bubbles at the top while flipping parity so every existing row
 * keeps its exact column count and hex alignment with zero lost bubbles.
 */
export function pushCeilingRow(
  grid: BubbleGrid,
  parityOffset: number,
  difficulty: BubbleDifficulty,
  rng: () => number = Math.random
): { grid: BubbleGrid; parityOffset: number; overflowed: boolean } {
  const cfg = BUBBLE_DIFFICULTIES[difficulty];
  const maxRows = grid.length;
  const { evenCols, oddCols } = inferBoardColsFromGrid(grid, parityOffset);
  const nextParity = (parityOffset + 1) % 2;
  const newTopCols = isOddRow(0, nextParity) ? oddCols : evenCols;
  const newTopRow = generateBubbleRow(newTopCols, cfg.colorCount, cfg.clusterBias, rng);

  // Check if bottom-most row had any bubbles before shifting out
  const overflowed = grid[maxRows - 1].some((cell) => cell !== null);
  const nextGrid: BubbleGrid = [newTopRow, ...grid.slice(0, maxRows - 1).map((r) => [...r])];

  // Also check if the new danger row (maxRows - 1) now contains bubbles
  const reachedDanger = nextGrid[maxRows - 1].some((cell) => cell !== null);

  return {
    grid: nextGrid,
    parityOffset: nextParity,
    overflowed: overflowed || reachedDanger,
  };
}

export function getBubbleCenter(
  row: number,
  col: number,
  radius: number,
  paddingX: number,
  paddingY: number,
  parityOffset = 0
): { x: number; y: number } {
  const rowHeight = radius * Math.sqrt(3);
  const offsetX = isOddRow(row, parityOffset) ? radius : 0;
  return {
    x: paddingX + radius + col * radius * 2 + offsetX,
    y: paddingY + radius + row * rowHeight,
  };
}

export function getHexNeighbors(
  row: number,
  col: number,
  parityOffset = 0,
  gridOrBoard?: BubbleGrid | BubbleBoardConfig
): BubbleCellPos[] {
  const odd = isOddRow(row, parityOffset);
  const deltas = odd
    ? [
        [0, -1],
        [0, 1],
        [-1, 0],
        [-1, 1],
        [1, 0],
        [1, 1],
      ]
    : [
        [0, -1],
        [0, 1],
        [-1, -1],
        [-1, 0],
        [1, -1],
        [1, 0],
      ];

  const maxRows = Array.isArray(gridOrBoard)
    ? gridOrBoard.length
    : (gridOrBoard?.maxRows ?? BUBBLE_BOARDS.compact.maxRows);

  const result: BubbleCellPos[] = [];
  for (const [dr, dc] of deltas) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr < 0 || nr >= maxRows) continue;
    const rowCols = Array.isArray(gridOrBoard)
      ? gridOrBoard[nr].length
      : getColsForRow(nr, parityOffset, gridOrBoard ?? BUBBLE_BOARDS.compact);
    if (nc >= 0 && nc < rowCols) {
      result.push({ row: nr, col: nc });
    }
  }
  return result;
}

function collectColorCluster(
  grid: BubbleGrid,
  startRow: number,
  startCol: number,
  targetColor: NormalBubbleColor,
  parityOffset: number
): BubbleCellPos[] {
  const visited = new Set<string>();
  const queue: BubbleCellPos[] = [{ row: startRow, col: startCol }];
  const cluster: BubbleCellPos[] = [];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const key = `${curr.row},${curr.col}`;
    if (visited.has(key)) continue;
    visited.add(key);

    const val = grid[curr.row]?.[curr.col];
    if (val !== targetColor && val !== 'rainbow') continue;

    cluster.push(curr);
    for (const nb of getHexNeighbors(curr.row, curr.col, parityOffset, grid)) {
      const nbKey = `${nb.row},${nb.col}`;
      if (!visited.has(nbKey)) {
        const nbVal = grid[nb.row]?.[nb.col];
        if (nbVal === targetColor || nbVal === 'rainbow') {
          queue.push(nb);
        }
      }
    }
  }
  return cluster;
}

export function findPopCluster(
  grid: BubbleGrid,
  row: number,
  col: number,
  parityOffset = 0
): BubbleCellPos[] {
  const landed = grid[row]?.[col];
  if (!landed) return [];

  if (landed === 'rainbow') {
    const neighborColors = new Set<NormalBubbleColor>();
    for (const nb of getHexNeighbors(row, col, parityOffset, grid)) {
      const c = grid[nb.row]?.[nb.col];
      if (c && c !== 'rainbow') neighborColors.add(c);
    }
    const poppedMap = new Map<string, BubbleCellPos>();
    poppedMap.set(`${row},${col}`, { row, col });

    for (const color of neighborColors) {
      const group = collectColorCluster(grid, row, col, color, parityOffset);
      if (group.length >= 2) {
        for (const cell of group) {
          poppedMap.set(`${cell.row},${cell.col}`, cell);
        }
      }
    }
    return poppedMap.size >= 2 ? Array.from(poppedMap.values()) : [];
  }

  const cluster = collectColorCluster(grid, row, col, landed, parityOffset);
  return cluster.length >= 3 ? cluster : [];
}

export function findFloatingBubbles(grid: BubbleGrid, parityOffset = 0): BubbleCellPos[] {
  const anchored = new Set<string>();
  const queue: BubbleCellPos[] = [];

  for (let c = 0; c < grid[0].length; c += 1) {
    if (grid[0][c] !== null) {
      const key = `0,${c}`;
      anchored.add(key);
      queue.push({ row: 0, col: c });
    }
  }

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const nb of getHexNeighbors(curr.row, curr.col, parityOffset, grid)) {
      const key = `${nb.row},${nb.col}`;
      if (!anchored.has(key) && grid[nb.row][nb.col] !== null) {
        anchored.add(key);
        queue.push(nb);
      }
    }
  }

  const floating: BubbleCellPos[] = [];
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      if (grid[r][c] !== null && !anchored.has(`${r},${c}`)) {
        floating.push({ row: r, col: c });
      }
    }
  }
  return floating;
}

export function pickNextShooterColor(
  grid: BubbleGrid,
  difficulty: BubbleDifficulty = 'easy',
  _parityOffset = 0,
  rng: () => number = Math.random
): BubbleColor {
  const cfg = BUBBLE_DIFFICULTIES[difficulty];
  if (rng() < cfg.rainbowChance) return 'rainbow';

  const present = new Set<NormalBubbleColor>();
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      const val = grid[r][c];
      if (val && val !== 'rainbow') present.add(val);
    }
  }
  const pool = present.size > 0 ? Array.from(present) : NORMAL_COLORS.slice(0, cfg.colorCount);
  return pool[Math.floor(rng() * pool.length)];
}

export function countRemainingBubbles(grid: BubbleGrid, _parityOffset = 0): number {
  let total = 0;
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      if (grid[r][c] !== null) total += 1;
    }
  }
  return total;
}

export function findNearestEmptyCell(
  grid: BubbleGrid,
  x: number,
  y: number,
  radius: number,
  paddingX: number,
  paddingY: number,
  parityOffset = 0
): BubbleCellPos {
  let best: BubbleCellPos = { row: 0, col: 0 };
  let bestDistSq = Number.POSITIVE_INFINITY;

  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      if (grid[r][c] !== null) continue;
      const center = getBubbleCenter(r, c, radius, paddingX, paddingY, parityOffset);
      const dx = center.x - x;
      const dy = center.y - y;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = { row: r, col: c };
      }
    }
  }
  return best;
}

export interface AimPreviewResult {
  points: Array<{ x: number; y: number }>;
  landingCell: BubbleCellPos;
  landingCenter: { x: number; y: number };
  willPop: boolean;
  predictedPopCount: number;
}

/**
 * Simulates the exact projectile trajectory (with wall bounces) and predicts
 * the exact hex cell where the bubble will stop, plus whether it will trigger a pop!
 */
export function simulateAimTrajectory(params: {
  grid: BubbleGrid;
  parityOffset: number;
  startX: number;
  startY: number;
  angle: number;
  bubbleColor: BubbleColor;
  radius: number;
  paddingX: number;
  paddingY: number;
  canvasWidth: number;
}): AimPreviewResult {
  const {
    grid,
    parityOffset,
    startX,
    startY,
    angle,
    bubbleColor,
    radius,
    paddingX,
    paddingY,
    canvasWidth,
  } = params;

  const stepSize = BUBBLE_SHOT_SPEED / BUBBLE_SHOT_SUBSTEPS; // Matches live shot physics 1:1
  let px = startX;
  let py = startY;
  let dx = Math.cos(angle) * stepSize;
  let dy = Math.sin(angle) * stepSize;

  const hitDistSq = (radius * 1.88) ** 2;
  const points: Array<{ x: number; y: number }> = [];

  for (let step = 0; step < 420; step += 1) {
    px += dx;
    py += dy;

    if (px <= paddingX + radius) {
      px = paddingX + radius;
      dx = Math.abs(dx);
    } else if (px >= canvasWidth - paddingX - radius) {
      px = canvasWidth - paddingX - radius;
      dx = -Math.abs(dx);
    }

    if (step % 2 === 0) {
      points.push({ x: px, y: py });
    }

    let collided = py <= paddingY + radius;
    if (!collided) {
      outer: for (let r = 0; r < grid.length; r += 1) {
        for (let c = 0; c < grid[r].length; c += 1) {
          if (grid[r][c] === null) continue;
          const center = getBubbleCenter(r, c, radius, paddingX, paddingY, parityOffset);
          const distX = px - center.x;
          const distY = py - center.y;
          if (distX * distX + distY * distY <= hitDistSq) {
            collided = true;
            break outer;
          }
        }
      }
    }

    if (collided) break;
  }

  const landingCell = findNearestEmptyCell(
    grid,
    px,
    py,
    radius,
    paddingX,
    paddingY,
    parityOffset
  );
  const landingCenter = getBubbleCenter(
    landingCell.row,
    landingCell.col,
    radius,
    paddingX,
    paddingY,
    parityOffset
  );

  // Temporarily test if landing here triggers a pop (non-mutating copy)
  const testGrid = grid.map((r) => [...r]);
  testGrid[landingCell.row][landingCell.col] = bubbleColor;
  const popCluster = findPopCluster(testGrid, landingCell.row, landingCell.col, parityOffset);

  return {
    points,
    landingCell,
    landingCenter,
    willPop: popCluster.length > 0,
    predictedPopCount: popCluster.length,
  };
}
