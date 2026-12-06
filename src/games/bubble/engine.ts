export type BubbleColor = 'pink' | 'yellow' | 'blue' | 'green' | 'purple' | 'rainbow';
export type NormalBubbleColor = Exclude<BubbleColor, 'rainbow'>;

export interface BubbleCellPos {
  row: number;
  col: number;
}

export const BUBBLE_EVEN_COLS = 8;
export const BUBBLE_ODD_COLS = 7;
export const BUBBLE_MAX_ROWS = 12;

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

export function getColsForRow(row: number): number {
  return row % 2 === 0 ? BUBBLE_EVEN_COLS : BUBBLE_ODD_COLS;
}

export function createEmptyBubbleGrid(): BubbleGrid {
  return Array.from({ length: BUBBLE_MAX_ROWS }, (_, r) =>
    Array.from({ length: getColsForRow(r) }, () => null)
  );
}

export function createInitialBubbleGrid(
  filledRows = 5,
  level = 1,
  rng: () => number = Math.random
): BubbleGrid {
  const grid = createEmptyBubbleGrid();
  const activeColors = NORMAL_COLORS.slice(0, Math.min(NORMAL_COLORS.length, level >= 2 ? 5 : 4));

  for (let r = 0; r < Math.min(filledRows, BUBBLE_MAX_ROWS - 3); r += 1) {
    const cols = getColsForRow(r);
    for (let c = 0; c < cols; c += 1) {
      // Cluster-friendly generation for kids: 45% chance to repeat left neighbor color
      if (c > 0 && grid[r][c - 1] && rng() < 0.42) {
        grid[r][c] = grid[r][c - 1];
      } else {
        grid[r][c] = activeColors[Math.floor(rng() * activeColors.length)];
      }
    }
  }
  return grid;
}

export function getBubbleCenter(
  row: number,
  col: number,
  radius: number,
  paddingX: number,
  paddingY: number
): { x: number; y: number } {
  const rowHeight = radius * Math.sqrt(3);
  const offsetX = row % 2 === 1 ? radius : 0;
  return {
    x: paddingX + radius + col * radius * 2 + offsetX,
    y: paddingY + radius + row * rowHeight,
  };
}

export function getHexNeighbors(row: number, col: number): BubbleCellPos[] {
  const isOdd = row % 2 === 1;
  const deltas = isOdd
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

  const result: BubbleCellPos[] = [];
  for (const [dr, dc] of deltas) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr < BUBBLE_MAX_ROWS && nc >= 0 && nc < getColsForRow(nr)) {
      result.push({ row: nr, col: nc });
    }
  }
  return result;
}

function collectColorCluster(
  grid: BubbleGrid,
  startRow: number,
  startCol: number,
  targetColor: NormalBubbleColor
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
    for (const nb of getHexNeighbors(curr.row, curr.col)) {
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

/**
 * Returns all bubbles that should pop when a bubble lands at (row, col).
 * Normal bubbles need >= 3 connected matching bubbles.
 * Rainbow bubble pops the largest adjacent cluster (even >= 2 total) or every adjacent same-color group!
 */
export function findPopCluster(
  grid: BubbleGrid,
  row: number,
  col: number
): BubbleCellPos[] {
  const landed = grid[row]?.[col];
  if (!landed) return [];

  if (landed === 'rainbow') {
    const neighborColors = new Set<NormalBubbleColor>();
    for (const nb of getHexNeighbors(row, col)) {
      const c = grid[nb.row]?.[nb.col];
      if (c && c !== 'rainbow') neighborColors.add(c);
    }
    const poppedMap = new Map<string, BubbleCellPos>();
    poppedMap.set(`${row},${col}`, { row, col });

    for (const color of neighborColors) {
      const group = collectColorCluster(grid, row, col, color);
      if (group.length >= 2) {
        for (const cell of group) {
          poppedMap.set(`${cell.row},${cell.col}`, cell);
        }
      }
    }
    return poppedMap.size >= 2 ? Array.from(poppedMap.values()) : [];
  }

  const cluster = collectColorCluster(grid, row, col, landed);
  return cluster.length >= 3 ? cluster : [];
}

/**
 * Finds all bubbles not anchored to ceiling row 0.
 */
export function findFloatingBubbles(grid: BubbleGrid): BubbleCellPos[] {
  const anchored = new Set<string>();
  const queue: BubbleCellPos[] = [];

  for (let c = 0; c < getColsForRow(0); c += 1) {
    if (grid[0][c] !== null) {
      const key = `0,${c}`;
      anchored.add(key);
      queue.push({ row: 0, col: c });
    }
  }

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const nb of getHexNeighbors(curr.row, curr.col)) {
      const key = `${nb.row},${nb.col}`;
      if (!anchored.has(key) && grid[nb.row][nb.col] !== null) {
        anchored.add(key);
        queue.push(nb);
      }
    }
  }

  const floating: BubbleCellPos[] = [];
  for (let r = 0; r < BUBBLE_MAX_ROWS; r += 1) {
    for (let c = 0; c < getColsForRow(r); c += 1) {
      if (grid[r][c] !== null && !anchored.has(`${r},${c}`)) {
        floating.push({ row: r, col: c });
      }
    }
  }
  return floating;
}

export function pickNextShooterColor(
  grid: BubbleGrid,
  rng: () => number = Math.random
): BubbleColor {
  // 10% joyful chance for a Rainbow wild bubble!
  if (rng() < 0.1) return 'rainbow';

  const present = new Set<NormalBubbleColor>();
  for (let r = 0; r < BUBBLE_MAX_ROWS; r += 1) {
    for (let c = 0; c < getColsForRow(r); c += 1) {
      const val = grid[r][c];
      if (val && val !== 'rainbow') present.add(val);
    }
  }
  const pool = present.size > 0 ? Array.from(present) : NORMAL_COLORS.slice(0, 4);
  return pool[Math.floor(rng() * pool.length)];
}

export function countRemainingBubbles(grid: BubbleGrid): number {
  let total = 0;
  for (let r = 0; r < BUBBLE_MAX_ROWS; r += 1) {
    for (let c = 0; c < getColsForRow(r); c += 1) {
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
  paddingY: number
): BubbleCellPos {
  let best: BubbleCellPos = { row: 0, col: 0 };
  let bestDistSq = Number.POSITIVE_INFINITY;

  for (let r = 0; r < BUBBLE_MAX_ROWS; r += 1) {
    for (let c = 0; c < getColsForRow(r); c += 1) {
      if (grid[r][c] !== null) continue;
      const center = getBubbleCenter(r, c, radius, paddingX, paddingY);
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
