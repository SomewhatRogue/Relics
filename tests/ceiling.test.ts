// One ceiling for everything, a floor on a full charge, EARLY RECOVERY (docs/design/modifier-ranges.md, 2026-11-28).
import { describe, expect, it } from 'vitest';
import { ArenaRoom } from '../src/sim/room';
import { staminaMax, statsOf } from '../src/sim/gearstats';
import { releaseWindow } from '../src/sim/knacks';
import { stun, useStunners } from '../src/sim/stuns';
import { chargeFull } from '../src/sim/hero';
import { CHARGE, WEAPONS } from '../src/shared/tuning';
import { gearStats } from '../src/shared/gear';
import { modFits } from '../src/shared/mods';
import type { Item } from '../src/shared/loot';

const ring = (mods: { id: string; v: number }[]) => ({ slot: 'ring', quality: 'turning', traits: [], mods, level: 0 }) as unknown as Item;

function hero(weapon: string, rings: Item[], perks: string[] = []) {
  const room = new ArenaRoom(3, { scrappers: false });
  const h = room.join('me');
  Object.assign(h, { weapon, rings, perks, armor: null });
  return h;
}

describe('the ceiling', () => {
  it('holds quickness, charge speed and stamina recovery with knacks counted', () => {
    const h = hero('wand', [ring([{ id: 'quick', v: 0.3 }, { id: 'draw', v: 0.5 }, { id: 'breath', v: 0.6 }]), ring([{ id: 'quick', v: 0.3 }, { id: 'breath', v: 0.6 }])], ['m_draw', 'm_breath']);
    const s = statsOf(h);
    expect(s.quick).toBeLessThanOrEqual(0.3);
    expect(s.draw).toBeLessThanOrEqual(0.5);
    expect(s.breath).toBeLessThanOrEqual(0.8);
  });
  it('caps health, knockback and healing from gear at last', () => {
    const g = gearStats(undefined, null, [ring([{ id: 'health', v: 120 }, { id: 'knock', v: 0.5 }]), ring([{ id: 'health', v: 120 }, { id: 'knock', v: 0.5 }])]);
    expect(g.health).toBeLessThanOrEqual(150);
    expect(g.knock).toBeLessThanOrEqual(0.6);
  });
  it('never lets a full charge go under the floor, and leaves a kit already quicker alone', () => {
    const h = hero('wand', [ring([{ id: 'draw', v: 0.5 }])]);
    expect(chargeFull(WEAPONS.wand, h)).toBeGreaterThanOrEqual(CHARGE.floor - 1e-9);
    expect(chargeFull({ ...WEAPONS.wand, draw: 0.3 }, h)).toBeCloseTo(0.3);
  });
  it('a Mage never rolls SPEED', () => {
    expect(modFits('foot', 'MAGE')).toBe(false);
    expect(modFits('foot', 'ROGUE')).toBe(true);
  });
  it('EARLY RECOVERY: stamina starts coming back sooner', () => {
    const room = new ArenaRoom(3, { scrappers: false });
    const plain = room.join('a'), rested = room.join('b');
    for (const h of [plain, rested]) Object.assign(h, { weapon: 'sword', stamina: 20, staminaAt: room.time, x: 5, y: 5 });
    rested.rings = [ring([{ id: 'rest', v: 0.4 }])];
    for (let i = 0; i < 15; i++) room.step();
    expect(rested.stamina).toBeGreaterThan(plain.stamina);
  });
  it('MAX STAMINA, PERFECT WINDOW and STUN LENGTH do what they say', () => {
    const plain = hero('longbow', []), geared = hero('longbow', [ring([{ id: 'endure', v: 20 }, { id: 'hold', v: 0.05 }, { id: 'stagger', v: 0.3 }])]);
    expect(staminaMax(geared) - staminaMax(plain)).toBe(20);
    expect(releaseWindow(geared) - releaseWindow(plain)).toBeCloseTo(0.05);
    const room = new ArenaRoom(3, { scrappers: true });
    const e = room.enemies[0];
    useStunners([geared]);
    stun(e, geared.id, room.time, 1);
    expect(e.actDur).toBeCloseTo(1.3);
    useStunners([]);
  });
});
