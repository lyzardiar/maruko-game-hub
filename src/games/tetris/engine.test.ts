import { describe, expect, it } from 'vitest';
import {
  BOARD_COLS,
  BOARD_ROWS,
  createEmptyBoard,
  createInitialTetrisState,
  getGhostRow,
  hardDrop,
  movePiece,
  rotatePiece,
  spawnPiece,
} from './engine';

describe('Candy Tetris Engine', () => {
  it('initializes a 10x20 empty board with active and next piece', () => {
    const s = createInitialTetrisState('slow', () => 0.3);
    expect(s.board).toHaveLength(BOARD_ROWS);
    expect(s.board[0]).toHaveLength(BOARD_COLS);
    expect(s.gameOver).toBe(false);
    expect(s.score).toBe(0);
  });

  it('moves left/right within bounds and stops at wall', () => {
    let s = createInitialTetrisState('slow', () => 0.1);
    s = { ...s, active: spawnPiece('O') };
    const startCol = s.active.col;
    const left = movePiece(s, 0, -1);
    expect(left.active.col).toBe(startCol - 1);

    let farLeft = s;
    for (let i = 0; i < 12; i += 1) {
      farLeft = movePiece(farLeft, 0, -1);
    }
    expect(farLeft.active.col).toBe(0);
  });

  it('rotates piece cleanly with wall kick near border', () => {
    let s = createInitialTetrisState('slow', () => 0.2);
    s = { ...s, active: { ...spawnPiece('I'), col: 0, row: 2 } };
    const rotated = rotatePiece(s);
    expect(rotated.active.matrix).not.toEqual(s.active.matrix);
  });

  it('computes ghost landing row and clears full lines on hard drop', () => {
    const board = createEmptyBoard();
    // Fill bottom row except columns 4 and 5
    for (let c = 0; c < BOARD_COLS; c += 1) {
      if (c !== 4 && c !== 5) board[BOARD_ROWS - 1][c] = 'T';
      if (c !== 4 && c !== 5) board[BOARD_ROWS - 2][c] = 'L';
    }

    const base = createInitialTetrisState('normal', () => 0.4);
    const ready = {
      ...base,
      board,
      active: { ...spawnPiece('O'), row: 0, col: 4 },
    };

    expect(getGhostRow(ready.board, ready.active)).toBe(BOARD_ROWS - 2);

    const afterDrop = hardDrop(ready, () => 0.4);
    expect(afterDrop.lines).toBe(2);
    expect(afterDrop.lastClearedLines).toBe(2);
    expect(afterDrop.score).toBeGreaterThanOrEqual(300);
    // Bottom two rows cleared!
    expect(afterDrop.board[BOARD_ROWS - 1].every((c) => c === null)).toBe(true);
  });
});
