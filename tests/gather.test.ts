import { describe, expect, it } from 'vitest';
import { gathered, GATHER, nearArea } from '../src/shared/gather';

describe('the party together at a way out', () => {
  const way = { x: 10, y: 0, w: 4, h: 1 };
  it('someone in it and everyone near it, not everyone in it', () => {
    expect(gathered(way, [{ x: 12, y: 0.5 }, { x: 12, y: 3 }, { x: 8, y: 2 }])).toBe(true);
    // Nobody in it yet: not together, however near.
    expect(gathered(way, [{ x: 12, y: 2 }, { x: 12, y: 3 }])).toBe(false);
    // One straggler too far off.
    expect(gathered(way, [{ x: 12, y: 0.5 }, { x: 12, y: 1 + GATHER + 0.5 }])).toBe(false);
    expect(gathered(way, [])).toBe(false);
  });
  it('near is measured from the edge of the way', () => {
    expect(nearArea(way, 12, 0.5)).toBe(true);
    expect(nearArea(way, 14 + GATHER - 0.1, 0.5)).toBe(true);
    expect(nearArea(way, 14 + GATHER + 0.1, 0.5)).toBe(false);
  });
});
