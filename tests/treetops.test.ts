import { describe, expect, it } from 'vitest';
import type { Round } from '../src/shared/arena';
import { topTrees } from '../src/shared/treetops';

// A made-up map: ground you can reach is x 0..20, y 10..20; a pocket you can't reach is x 0..20, y 0..4.
const reach = (x: number, y: number) => x >= 0 && x <= 20 && y >= 10 && y <= 20;
const unreach = (x: number, y: number) => reach(x, y) || (x >= 0 && x <= 20 && y >= 0 && y <= 4 && false);
const pine = (x: number, y: number): Round => ({ x, y, r: 0.5, kind: 'pine' });

describe('trees that hide nobody', () => {
  it('marks a tall tree south of reachable ground, and not one north of it', () => {
    const south = pine(10, 21.5), north = pine(10, 9.5);
    expect(topTrees([south, north], reach)).toEqual([south]);
  });
  it('leaves a tree beyond ground nobody can reach whole', () => {
    const far = pine(10, 40);
    expect(topTrees([far], unreach)).toEqual([]);
  });
  it('reaches by the kind: a bush hides nothing, a broadleaf less than a pine', () => {
    const bush: Round = { x: 10, y: 21.5, r: 0.5, kind: 'bush' };
    const oak: Round = { x: 10, y: 27, r: 0.5, kind: 'tree' }, p = pine(12, 27);
    expect(topTrees([bush, oak, p], reach)).toEqual([p]);
  });
  it('keeps a tree standing in the play space whole, unless a door or the like lies behind it', () => {
    const among = pine(10, 15);
    expect(topTrees([among], reach)).toEqual([]);
    expect(topTrees([among], reach, [{ x: 10.5, y: 12 }])).toEqual([among]);
  });
  it('lets a tree a tile aside count, and one two tiles aside not', () => {
    const near = pine(20.9, 21.5), wide = pine(23, 21.5);
    expect(topTrees([near, wide], reach)).toEqual([near]);
  });
});

describe('the map\'s bottom edge', () => {
  it('counts a tree in its last rows as the wood closing the screen, though a sliver of ground lies south', () => {
    const ground = (x: number, y: number) => y >= 10 && y <= 19.7;
    const edge = pine(10, 18), inner = pine(10, 15);
    expect(topTrees([edge, inner], ground, [], 20)).toEqual([edge]);
  });
});
