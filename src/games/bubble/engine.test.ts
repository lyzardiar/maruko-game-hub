import { describe, expect, it } from 'vitest';
import {
  BUBBLE_EVEN_COLS,
  BUBBLE_ODD_COLS,
  createEmptyBubbleGrid,
  findFloatingBubbles,
  findPopCluster,
  getHexNeighbors,
  pushCeilingRow,
  simulateAimTrajectory,
} from './engine';

describe('Rainbow Bubble Shooter Engine', () => {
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

  it('pushes a new ceiling row down while preserving parity and column counts', () => {
    const grid = createEmptyBubbleGrid(0);
    grid[0][7] = 'blue'; // rightmost cell of 8-col even row
    const pushed = pushCeilingRow(grid, 0, 'normal', () => 0.2);

    expect(pushed.parityOffset).toBe(1);
    expect(pushed.grid[0]).toHaveLength(BUBBLE_ODD_COLS);
    expect(pushed.grid[1]).toHaveLength(BUBBLE_EVEN_COLS);
    // Original cell (0,7) shifted intact to (1,7)!
    expect(pushed.grid[1][7]).toBe('blue');
    expect(pushed.overflowed).toBe(false);
  });

  it('predicts exact landing cell and pop preview along straight aim trajectory', () => {
    const grid = createEmptyBubbleGrid(0);
    grid[0][3] = 'pink';
    grid[0][4] = 'pink';

    const preview = simulateAimTrajectory({
      grid,
      parityOffset: 0,
      startX: 180,
      startY: 498,
      angle: -Math.PI / 2,
      bubbleColor: 'pink',
      radius: 21,
      paddingX: 12,
      paddingY: 12,
      canvasWidth: 360,
    });

    expect(preview.landingCell.row).toBe(1);
    expect(preview.landingCell.col).toBe(3);
    expect(preview.willPop).toBe(true);
    expect(preview.predictedPopCount).toBe(3);
    expect(preview.points.length).toBeGreaterThan(5);
  });
});
