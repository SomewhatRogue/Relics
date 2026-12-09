/** The self-play bot's gear (src/sim/bot/gearbot.ts): the same for the same seed, better at higher levels, `good` above `level`. */
import { describe, expect, it } from 'vitest';
import { dressFor, gearKind, type BotKit } from '../src/sim/bot/gearbot';
import { itemPoints, plusOf, TIER_ORDER } from '../src/shared/gear';
import type { Item } from '../src/shared/loot';

const pieces = (k: BotKit): Item[] => [k.weapon, k.armor, k.legs, ...k.rings, ...Object.values(k.worn)];
/** What a kit adds up to: each piece's points with its plus on top. */
const worth = (k: BotKit) => pieces(k).reduce((s, i) => s + itemPoints(i) * (1 + 0.1 * plusOf(i)), 0);

describe('the bot dressed for its level', () => {
  it('dresses the same way for the same seed, and differently for another', () => {
    expect(dressFor('RANGER', 'longbow', 8, 'level', 3)).toEqual(dressFor('RANGER', 'longbow', 8, 'level', 3));
    expect(dressFor('RANGER', 'longbow', 8, 'level', 3)).not.toEqual(dressFor('RANGER', 'longbow', 8, 'level', 4));
  });

  it('every slot filled, the weapon the kit asked for, armor of the class weight, nothing rarer than PRE-WAR', () => {
    const k = dressFor('WARRIOR', 'greatsword', 6, 'level', 1)!;
    expect(k.weapon.kit).toBe('greatsword');
    expect(k.armor.armor).toBe('heavy');
    expect(k.rings).toHaveLength(2);
    expect(Object.keys(k.worn).sort()).toEqual(['feet', 'hands', 'head', 'neck']);
    for (const i of pieces(k)) expect(TIER_ORDER.indexOf(i.quality)).toBeLessThanOrEqual(TIER_ORDER.indexOf('tolmouth'));
    for (const i of pieces(k)) expect(i.ilvl).toBeGreaterThanOrEqual(4);
  });

  it('a higher level wears better, and `good` better again', () => {
    for (let seed = 1; seed <= 5; seed++) for (const cls of ['WARRIOR', 'MAGE'] as const) {
      const kit = cls === 'WARRIOR' ? 'sword' : 'wand';
      const low = dressFor(cls, kit, 3, 'level', seed)!, high = dressFor(cls, kit, 8, 'level', seed)!, good = dressFor(cls, kit, 8, 'good', seed)!;
      expect(worth(high)).toBeGreaterThan(worth(low));
      expect(worth(good)).toBeGreaterThan(worth(high));
      expect(plusOf(high.weapon)).toBeGreaterThan(plusOf(low.weapon));
    }
  });

  it('starter at level 1 and when asked; level above it by default', () => {
    expect(dressFor('ROGUE', 'daggers', 8, 'starter', 1)).toBeNull();
    expect(gearKind(undefined, 1)).toBe('starter');
    expect(gearKind('', 7)).toBe('level');
    expect(gearKind('good', 1)).toBe('good');
  });
});
