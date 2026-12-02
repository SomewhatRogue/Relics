import { describe, expect, it } from 'vitest';
import { rollDir } from '../src/sim/hero';
import { NO_INTENT, type Hero } from '../src/sim/types';

const ranger = { weapon: 'longbow', fx: 0, fy: -1 } as unknown as Hero;

describe("the Ranger's aimed jump", () => {
  it('jumps back by default, still facing', () => {
    expect(rollDir(ranger, NO_INTENT)).toEqual([-0, 1]);
  });
  it('jumps the way dragged from the dodge button', () => {
    const [x, y] = rollDir(ranger, { ...NO_INTENT, rdx: 1, rdy: 0 });
    expect([x, y]).toEqual([1, 0]);
    // A drag too short to mean anything: back as ever.
    expect(rollDir(ranger, { ...NO_INTENT, rdx: 0.1, rdy: 0.1 })).toEqual([-0, 1]);
  });
});
