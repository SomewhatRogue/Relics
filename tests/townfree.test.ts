/** In town the bar never runs down: dashes, blinks and the rest are free there (Kyle, 2026-12-08). */
import { describe, expect, it } from 'vitest';
import { ARENA, type GameMap } from '../src/shared/arena';
import { TOWN_HASTE } from '../src/shared/town';
import { TICK } from '../src/shared/tuning';
import { staminaMax } from '../src/sim/gearstats';
import { ArenaRoom } from '../src/sim/room';
import { NO_INTENT } from '../src/sim/types';

const open: GameMap = { ...ARENA, name: 'OPEN', rounds: [], braziers: [], blocks: [], hero: { x: 5, y: 8 }, exit: null } as GameMap;
const town: GameMap = { ...open, name: 'TOWNISH', haste: TOWN_HASTE };

/** Dodge as often as the kit allows for `secs`, back and forth; how many began, and the lowest the bar got between them. */
function dodges(map: GameMap, weapon: string, secs: number) {
  const room = new ArenaRoom(1, { map, foes: [] });
  const h = room.join('me');
  Object.assign(h, { weapon, x: 8, y: 8 });
  let seq = 0, n = 0, low = Infinity, winded = false;
  for (let i = 0; i < Math.round(secs / TICK); i++) {
    room.setIntent('me', { ...NO_INTENT, mx: n % 2 ? -1 : 1, my: 0, rollSeq: ++seq });
    room.step();
    for (const e of room.events) if (e.k === 'roll' || e.k === 'blink') n++;
    if (h.act === 'idle') low = Math.min(low, h.stamina);
    winded ||= !!h.winded;
  }
  return { n, low, winded, h };
}

describe('the bar in town', () => {
  for (const weapon of ['daggers', 'wand', 'longbow']) {
    it(`${weapon}: dodging never runs it down in town, and does outside`, () => {
      const out = dodges(open, weapon, 12), inn = dodges(town, weapon, 12);
      expect(out.low).toBeLessThan(staminaMax(out.h));
      expect(inn.low).toBe(staminaMax(inn.h));
      expect(inn.winded).toBe(false);
      expect(inn.n).toBeGreaterThanOrEqual(out.n);
    });
  }
  it('a Rogue who dashes without stopping is winded outside and never in town', () => {
    const out = dodges(open, 'daggers', 12), inn = dodges(town, 'daggers', 12);
    expect(out.winded).toBe(true);
    expect(inn.n).toBeGreaterThan(out.n);
  });
  it("a Warrior's leap and charge come back at once in town, and keep their wait outside", () => {
    const uses = (map: GameMap, relic: string) => {
      const room = new ArenaRoom(1, { map, foes: [] });
      const h = room.join('me');
      Object.assign(h, { weapon: 'sword', x: 12, y: 8, fx: 1, fy: 0, relics: [relic], relic });
      let seq = 0, n = 0, was = h.relicReady[relic as keyof typeof h.relicReady];
      for (let i = 0; i < Math.round(12 / TICK); i++) {
        room.setIntent('me', { ...NO_INTENT, relicSeq: ++seq, sax: n % 2 ? -3 : 3, say: 0 });
        room.step();
        const at = h.relicReady[relic as keyof typeof h.relicReady];
        if (at !== was) n++, (was = at);
      }
      return n;
    };
    for (const relic of ['horn', 'bash']) {
      expect(uses(open, relic)).toBe(1);
      expect(uses(town, relic)).toBeGreaterThan(4);
    }
    // A skill that carries nobody keeps its wait in town.
    expect(uses(town, 'stamp')).toBe(1);
  });
});

describe("the Ranger's jump perks", () => {
  it('LONG JUMP and FAR JUMP each carry the jump further, and add up', async () => {
    const { dodgeReach } = await import('../src/sim/knacks');
    const { newHero } = await import('../src/sim/hero');
    const h = newHero('me', 5, 5);
    h.weapon = 'longbow';
    const base = dodgeReach(h);
    h.perks = ['r_jump'];
    const one = dodgeReach({ ...h, perks: ['r_jump'] });
    const two = dodgeReach({ ...h, perks: ['r_jump', 'r_leap'] });
    expect(one).toBeCloseTo(base * 1.15, 5);
    expect(two).toBeCloseTo(base * 1.3, 5);
  });
});
