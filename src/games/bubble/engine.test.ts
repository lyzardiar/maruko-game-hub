import { describe, expect, it } from 'vitest';
import {
  createEmptyBubbleGrid,
  findFloatingBubbles,
  findPopCluster,
  getHexNeighbors,
} from './engine';

describe('Rainbow Bubble Shooter Engine', () => {
  it('computes correct hex neighbors for even and odd rows', () => {
    const evenNb = getHexNeighbors(2, 3);
    expect(evenNb).toHaveLength(6);
    const oddNb = getHexNeighbors(1, 3);
    expect(oddNb).toHaveLength(6);
  });

  it('pops 3 or more connected same-color bubbles', () => {
    const grid = createEmptyBubbleGrid();
    grid[0][2] = 'pink';
    grid[0][3] = 'pink';
    grid[1][2] = 'pink';
    grid[0][4] = 'blue';

    const popped = findPopCluster(grid, 1, 2);
    expect(popped).toHaveLength(3);

    // Only 1 blue bubble -> should not pop
    expect(findPopCluster(grid, 0, 4)).toHaveLength(0);
  });

  it('pops adjacent bubbles when landing a rainbow wild bubble', () => {
    const grid = createEmptyBubbleGrid();
    grid[0][2] = 'yellow';
    grid[0][3] = 'yellow';
    grid[1][2] = 'rainbow';

    const popped = findPopCluster(grid, 1, 2);
    expect(popped).toHaveLength(3);
  });

  it('detects unanchored floating bubbles after support is cleared', () => {
    const grid = createEmptyBubbleGrid();
    grid[0][0] = 'green'; // anchored
    grid[2][2] = 'purple'; // floating (not connected to row 0)
    grid[3][2] = 'blue';   // floating

    const floating = findFloatingBubbles(grid);
    expect(floating).toHaveLength(2);
  });
});
