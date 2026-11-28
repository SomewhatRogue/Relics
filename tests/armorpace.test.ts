// Plate slows only those not made for it (Kyle, 2026-11-27): a Warrior or Cleric walks at full pace in it.
// A Mage is much burdened by plate, attacks and casts too, a little by mail, not at all by leathers (2026-11-28).
import { describe, expect, it } from 'vitest';
import { gearStats } from '../src/shared/gear';
import { ARMOR } from '../src/shared/budget';
import type { Item } from '../src/shared/loot';

const body = (armor: string) => ({ name: armor, slot: 'armor', armor, mods: [] }) as unknown as Item;
const plate = body('heavy');

describe('armour and pace', () => {
  it('a Warrior and a Cleric walk unslowed in plate; a Ranger or Rogue is slowed', () => {
    expect(gearStats(undefined, plate, [], null, 'WARRIOR').speed).toBe(1);
    expect(gearStats(undefined, plate, [], null, 'HEALER').speed).toBe(1);
    for (const c of ['RANGER', 'ROGUE'] as const) expect(gearStats(undefined, plate, [], null, c).speed).toBeCloseTo(ARMOR.heavy.speed);
  });
  it('a Mage: plate slows walking, swings, casts and charging a lot, mail a little, leathers not at all', () => {
    const [l, m, h] = (['light', 'medium', 'heavy'] as const).map((w) => gearStats(undefined, body(w), [], null, 'MAGE'));
    expect(l.speed).toBe(1);
    expect(l.quick).toBe(0);
    expect(m.speed).toBeLessThan(1);
    expect(m.quick).toBeLessThan(0);
    expect(h.speed).toBeLessThan(ARMOR.heavy.speed);
    expect(h.quick).toBeLessThan(m.quick);
    expect(h.draw).toBeLessThan(0);
    // A Warrior's swing is never slowed by its plate.
    expect(gearStats(undefined, plate, [], null, 'WARRIOR').quick).toBe(0);
  });
});
