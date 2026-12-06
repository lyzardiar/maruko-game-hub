export type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
export type TetrisSpeed = 'slow' | 'normal' | 'fast';

export interface ActivePiece {
  type: TetrominoType;
  matrix: number[][];
  row: number;
  col: number;
}

export interface TetrisState {
  board: Array<Array<TetrominoType | null>>;
  active: ActivePiece;
  nextType: TetrominoType;
  bag: TetrominoType[];
  score: number;
  lines: number;
  level: number;
  speed: TetrisSpeed;
  gameOver: boolean;
  lastClearedLines: number;
}

export const BOARD_ROWS = 20;
export const BOARD_COLS = 10;

export const TETROMINO_SHAPES: Record<TetrominoType, number[][]> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

export const TETROMINO_COLORS: Record<
  TetrominoType,
  { fill: string; border: string; glow: string }
> = {
  I: { fill: 'bg-cyan-400', border: 'border-cyan-200', glow: 'shadow-cyan-400/50' },
  O: { fill: 'bg-amber-300', border: 'border-yellow-100', glow: 'shadow-amber-300/50' },
  T: { fill: 'bg-purple-400', border: 'border-purple-200', glow: 'shadow-purple-400/50' },
  S: { fill: 'bg-emerald-400', border: 'border-emerald-200', glow: 'shadow-emerald-400/50' },
  Z: { fill: 'bg-rose-400', border: 'border-rose-200', glow: 'shadow-rose-400/50' },
  J: { fill: 'bg-blue-400', border: 'border-blue-200', glow: 'shadow-blue-400/50' },
  L: { fill: 'bg-orange-400', border: 'border-orange-200', glow: 'shadow-orange-400/50' },
};

const ALL_TYPES: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

export function createEmptyBoard(): Array<Array<TetrominoType | null>> {
  return Array.from({ length: BOARD_ROWS }, () =>
    Array.from({ length: BOARD_COLS }, () => null)
  );
}

export function createBag(rng: () => number = Math.random): TetrominoType[] {
  const bag = [...ALL_TYPES];
  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function drawFromBag(
  bag: TetrominoType[],
  rng: () => number
): { type: TetrominoType; nextBag: TetrominoType[] } {
  const working = bag.length > 0 ? [...bag] : createBag(rng);
  const type = working.shift()!;
  return {
    type,
    nextBag: working.length > 0 ? working : createBag(rng),
  };
}

export function spawnPiece(type: TetrominoType): ActivePiece {
  const matrix = TETROMINO_SHAPES[type].map((row) => [...row]);
  const col = Math.floor((BOARD_COLS - matrix[0].length) / 2);
  return { type, matrix, row: 0, col };
}

export function rotateMatrixCW(matrix: number[][]): number[][] {
  const size = matrix.length;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => matrix[size - 1 - c][r])
  );
}

export function canPlace(
  board: Array<Array<TetrominoType | null>>,
  matrix: number[][],
  row: number,
  col: number
): boolean {
  for (let r = 0; r < matrix.length; r += 1) {
    for (let c = 0; c < matrix[r].length; c += 1) {
      if (!matrix[r][c]) continue;
      const br = row + r;
      const bc = col + c;
      if (bc < 0 || bc >= BOARD_COLS || br >= BOARD_ROWS) return false;
      if (br >= 0 && board[br][bc] !== null) return false;
    }
  }
  return true;
}

export function getGhostRow(
  board: Array<Array<TetrominoType | null>>,
  active: ActivePiece
): number {
  let row = active.row;
  while (canPlace(board, active.matrix, row + 1, active.col)) {
    row += 1;
  }
  return row;
}

export function getDropIntervalMs(speed: TetrisSpeed, level: number): number {
  const base = speed === 'slow' ? 900 : speed === 'normal' ? 620 : 380;
  const step = speed === 'slow' ? 35 : 42;
  return Math.max(120, base - (level - 1) * step);
}

export function createInitialTetrisState(
  speed: TetrisSpeed = 'slow',
  rng: () => number = Math.random
): TetrisState {
  const first = drawFromBag([], rng);
  const second = drawFromBag(first.nextBag, rng);
  return {
    board: createEmptyBoard(),
    active: spawnPiece(first.type),
    nextType: second.type,
    bag: second.nextBag,
    score: 0,
    lines: 0,
    level: 1,
    speed,
    gameOver: false,
    lastClearedLines: 0,
  };
}

export function movePiece(state: TetrisState, dRow: number, dCol: number): TetrisState {
  if (state.gameOver) return state;
  const nextRow = state.active.row + dRow;
  const nextCol = state.active.col + dCol;
  if (!canPlace(state.board, state.active.matrix, nextRow, nextCol)) {
    return state;
  }
  return {
    ...state,
    active: { ...state.active, row: nextRow, col: nextCol },
    lastClearedLines: 0,
  };
}

export function rotatePiece(state: TetrisState): TetrisState {
  if (state.gameOver) return state;
  const rotated = rotateMatrixCW(state.active.matrix);
  // Simple kid-friendly wall kicks
  const kicks = [0, -1, 1, -2, 2];
  for (const dx of kicks) {
    if (canPlace(state.board, rotated, state.active.row, state.active.col + dx)) {
      return {
        ...state,
        active: { ...state.active, matrix: rotated, col: state.active.col + dx },
        lastClearedLines: 0,
      };
    }
  }
  return state;
}

function lockAndSpawn(
  state: TetrisState,
  bonusPoints = 0,
  rng: () => number = Math.random
): TetrisState {
  const nextBoard = state.board.map((row) => [...row]);
  const { matrix, row: pRow, col: pCol, type } = state.active;

  for (let r = 0; r < matrix.length; r += 1) {
    for (let c = 0; c < matrix[r].length; c += 1) {
      if (!matrix[r][c]) continue;
      const br = pRow + r;
      const bc = pCol + c;
      if (br >= 0 && br < BOARD_ROWS && bc >= 0 && bc < BOARD_COLS) {
        nextBoard[br][bc] = type;
      }
    }
  }

  // Clear complete rows
  const remainingRows = nextBoard.filter((r) => r.some((cell) => cell === null));
  const cleared = BOARD_ROWS - remainingRows.length;
  while (remainingRows.length < BOARD_ROWS) {
    remainingRows.unshift(Array.from({ length: BOARD_COLS }, () => null));
  }

  const lineScores = [0, 100, 300, 500, 800];
  const addedScore = (lineScores[cleared] ?? 800) * state.level + bonusPoints;
  const totalLines = state.lines + cleared;
  const nextLevel = Math.floor(totalLines / 8) + 1;

  const nextActive = spawnPiece(state.nextType);
  const drawn = drawFromBag(state.bag, rng);
  const isOver = !canPlace(remainingRows, nextActive.matrix, nextActive.row, nextActive.col);

  return {
    ...state,
    board: remainingRows,
    active: nextActive,
    nextType: drawn.type,
    bag: drawn.nextBag,
    score: state.score + addedScore,
    lines: totalLines,
    level: nextLevel,
    gameOver: isOver,
    lastClearedLines: cleared,
  };
}

export function stepDown(
  state: TetrisState,
  rng: () => number = Math.random
): { next: TetrisState; locked: boolean } {
  if (state.gameOver) return { next: state, locked: false };
  if (canPlace(state.board, state.active.matrix, state.active.row + 1, state.active.col)) {
    return {
      next: {
        ...state,
        active: { ...state.active, row: state.active.row + 1 },
        lastClearedLines: 0,
      },
      locked: false,
    };
  }
  return { next: lockAndSpawn(state, 0, rng), locked: true };
}

export function hardDrop(
  state: TetrisState,
  rng: () => number = Math.random
): TetrisState {
  if (state.gameOver) return state;
  const targetRow = getGhostRow(state.board, state.active);
  const distance = Math.max(0, targetRow - state.active.row);
  const dropped: TetrisState = {
    ...state,
    active: { ...state.active, row: targetRow },
  };
  return lockAndSpawn(dropped, distance * 2, rng);
}
