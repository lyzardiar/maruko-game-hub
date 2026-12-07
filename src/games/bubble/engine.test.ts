import { describe, expect, it } from 'vitest';
import {
  BUBBLE_BOARDS,
  BUBBLE_EVEN_COLS,
  BUBBLE_ODD_COLS,
  countRemainingBubbles,
  createEmptyBubbleGrid,
  createInitialBubbleGrid,
  detectDefaultBoardSize,
  findFloatingBubbles,
  findPopCluster,
  getHexNeighbors,
  pushCeilingRow,
  simulateAimTrajectory,
} from './engine';

describe('Rainbow Bubble Shooter Engine', () => {
  it('detects compact vs wide default board size by viewport width', () => {
    expect(detectDefaultBoardSize(390)).toBe('compact');
    expect(detectDefaultBoardSize(767)).toBe('compact');
    expect(detectDefaultBoardSize(768)).toBe('wide');
    expect(detectDefaultBoardSize(1440)).toBe('wide');
  });

  it('computes correct hex neighbors for even and odd rows', () => {
    expect(getHexNeighbors(2, 3, 0)).toHaveLength(6);
    expect(getHexNeighbors(1, 3, 0)).toHaveLength(6);
    expect(getHexNeighbors(1, 3, 1)).toHaveLength(6);
  });

  it('pops 3 or more connected same-color bubbles', () => {
    const grid = createEmptyBubbleGrid(0);
    grid[0][2] = 'pink';
    grid[0][3] = 'pink';
    grid[1][2] = 'pink';
    grid[0][4] = 'blue';

    expect(findPopCluster(grid, 1, 2, 0)).toHaveLength(3);
    expect(findPopCluster(grid, 0, 4, 0)).toHaveLength(0);
  });

  it('pops adjacent bubbles when landing a rainbow wild bubble', () => {
    const grid = createEmptyBubbleGrid(0);
    grid[0][2] = 'yellow';
    grid[0][3] = 'yellow';
    grid[1][2] = 'rainbow';

    expect(findPopCluster(grid, 1, 2, 0)).toHaveLength(3);
  });

  it('detects unanchored floating bubbles after support is cleared', () => {
    const grid = createEmptyBubbleGrid(0);
    grid[0][0] = 'green';
    grid[2][2] = 'purple';
    grid[3][2] = 'blue';

    expect(findFloatingBubbles(grid, 0)).toHaveLength(2);
  });

  it('generates dense wide PC boards (14/13 x 15) with expected initial bubble counts', () => {
    const easy = createInitialBubbleGrid('easy', 1, () => 0.3, 'wide');
    const normal = createInitialBubbleGrid('normal', 1, () => 0.3, 'wide');
    const hard = createInitialBubbleGrid('hard', 1, () => 0.3, 'wide');

    expect(easy.grid).toHaveLength(15);
    expect(easy.grid[0]).toHaveLength(14);
    expect(easy.grid[1]).toHaveLength(13);

    // 6 rows: 14+13+14+13+14+13 = 81; 7 rows = 95; 8 rows = 108
    expect(countRemainingBubbles(easy.grid, easy.parityOffset)).toBe(81);
    expect(countRemainingBubbles(normal.grid, normal.parityOffset)).toBe(95);
    expect(countRemainingBubbles(hard.grid, hard.parityOffset)).toBe(108);
  });

  it('pushes a new ceiling row down while preserving parity and column counts on both board sizes', () => {
    const compactGrid = createEmptyBubbleGrid(0, 'compact');
    compactGrid[0][BUBBLE_EVEN_COLS - 1] = 'blue';
    const compactPushed = pushCeilingRow(compactGrid, 0, 'normal', () => 0.2);

    expect(compactPushed.parityOffset).toBe(1);
    expect(compactPushed.grid[0]).toHaveLength(BUBBLE_ODD_COLS);
    expect(compactPushed.grid[1]).toHaveLength(BUBBLE_EVEN_COLS);
    expect(compactPushed.grid[1][BUBBLE_EVEN_COLS - 1]).toBe('blue');
    expect(compactPushed.overflowed).toBe(false);

    const wideGrid = createEmptyBubbleGrid(0, 'wide');
    wideGrid[0][13] = 'purple'; // rightmost cell of 14-col wide board
    const widePushed = pushCeilingRow(wideGrid, 0, 'hard', () => 0.2);

    expect(widePushed.parityOffset).toBe(1);
    expect(widePushed.grid[0]).toHaveLength(13);
    expect(widePushed.grid[1]).toHaveLength(14);
    expect(widePushed.grid[1][13]).toBe('purple');
    expect(widePushed.overflowed).toBe(false);
  });

  it('predicts exact landing cell and pop preview on wide board', () => {
    const wide = BUBBLE_BOARDS.wide;
    const grid = createEmptyBubbleGrid(0, 'wide');
    grid[0][6] = 'pink';
    grid[0][7] = 'pink';

    const preview = simulateAimTrajectory({
      grid,
      parityOffset: 0,
      startX: wide.shooterX,
      startY: wide.shooterY,
      angle: -Math.PI / 2,
      bubbleColor: 'pink',
      radius: wide.radius,
      paddingX: wide.padX,
      paddingY: wide.padY,
      canvasWidth: wide.canvasWidth,
    });

    expect(preview.landingCell.row).toBe(1);
    expect(preview.landingCell.col).toBe(6);
    expect(preview.willPop).toBe(true);
    expect(preview.predictedPopCount).toBe(3);
    expect(preview.points.length).toBeGreaterThan(5);
  });
});
