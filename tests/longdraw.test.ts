/** THE LONG DRAW (sim/longdraw.ts, shared/ranger.ts LONG_DRAW): held past full and stood still, one shot twice as far, rooted for two seconds. */
import { describe, expect, it } from 'vitest';
import { armsOf } from '../src/client/aimreach';
import { ringOf } from '../src/client/interest';
import { LONG_DRAW, TICK, WEAPONS } from '../src/shared/tuning';
import { reachOf } from '../src/shared/vale/reach';
import { chargeFull } from '../src/sim/hero';
import { releaseWindow } from '../src/sim/knacks';
import { sightK, sighted } from '../src/sim/longdraw';
import { NO_INTENT, type Enemy, type FightEvent, type Intent } from '../src/sim/types';
import { foe, openField } from './valeyard';

const FULL = chargeFull(WEAPONS.longbow), READY = FULL + LONG_DRAW.beat + LONG_DRAW.draw;
/** A Ranger at (50, 100) facing north, and goblins that stand where they are put unless `go`. */
function range(at: number[], go = false, weapon: 'longbow' | 'shortbow' = 'longbow') {
  const { room, h } = openField(at.map((d, i) => foe('fodder', 50, 100 - d, i + 1)), [['me', 50, 100]]);
  Object.assign(h, { weapon, hp: 9999, maxHp: 9999, noHound: true });
  const es = room.allEnemies;
  for (const e of es) (e.hp = e.maxHp = 5000), (e.role = undefined);
  const evs: FightEvent[] = [];
  let seq = 0;
  const step = (i: Partial<Intent>, secs: number) => {
    for (let t = 0; t < secs - 1e-6; t += TICK) {
      room.setIntent('me', { ...NO_INTENT, attackSeq: seq, ay: -1, ...i });
      room.step(), evs.push(...room.events);
      if (!go) es.forEach((e, k) => Object.assign(e, { x: 50, y: 100 - at[k], act: 'idle', attack: null, kvx: 0, kvy: 0, fx: 0, fy: -1 }));
    }
  };
  /** Press and hold this long in all, then let go and let it fly. */
  const shot = (secs: number, i: Partial<Intent> = {}) => { seq++, step({ attack: true, ...i }, secs), step(i, 2); };
  return { room, h, es, evs, step, shot, press: () => seq++ };
}
const lost = (e: Enemy) => 5000 - e.hp;
const own = WEAPONS.longbow.heavy.range * reachOf({ vale: {} as never }, 'longbow').reach;

describe('the long draw', () => {
  it('reaches twice as far as the longbow does, and no ordinary arrow does', () => {
    const far = own * LONG_DRAW.reach - 2;
    const a = range([far]);
    a.shot(READY + 0.1);
    expect(lost(a.es[0])).toBeGreaterThan(0);
    const b = range([far]);
    b.shot(FULL + 0.05);
    expect(lost(b.es[0])).toBe(0);
    const c = range([own * LONG_DRAW.reach + 3]);
    c.shot(READY + 0.1);
    expect(lost(c.es[0])).toBe(0);
  });

  it('a second flash says it is ready, two seconds after the first; on it is the hardest, and before it is an ordinary arrow', () => {
    const at = (secs: number) => { const r = range([20]); r.shot(secs); return { n: lost(r.es[0]), evs: r.evs }; };
    const on = at(READY + 0.08), late = at(READY + 0.6), early = at(READY - 0.4), full = at(FULL + 0.5);
    expect(on.n).toBeGreaterThan(late.n * 1.5);
    expect(late.n).toBeGreaterThan(early.n * 1.1);
    expect(early.n).toBe(full.n);
    expect(on.evs.filter((e) => e.k === 'charged')).toHaveLength(2);
    expect(on.evs.filter((e) => e.k === 'longready')).toHaveLength(1);
    expect(early.evs.filter((e) => e.k === 'longready')).toHaveLength(0);
    expect(LONG_DRAW.beat + LONG_DRAW.draw).toBeCloseTo(2);
    expect(releaseWindow(range([20]).h)).toBeLessThan(LONG_DRAW.beat);
  });

  it('held too long it tires as a full draw does, and never under it', () => {
    const at = (secs: number) => { const r = range([20]); r.shot(secs); return lost(r.es[0]); };
    expect(at(READY + 6)).toBeLessThan(at(READY + 0.6) * 0.75);
  });

  it('two arrows in the same time do more to anyone the bow reaches already', () => {
    const count = (hold: number) => { const r = range([18]); let t = 0; while (t < 12.6) r.press(), r.step({ attack: true }, hold), r.step({}, 0.55), (t += hold + 0.55); r.step({}, 1); return lost(r.es[0]) / t; };
    const today = count(FULL + 0.05), long = count(READY + 0.08);
    console.log(`at 18 tiles, on the beat each time: ${today.toFixed(1)} a second today, ${long.toFixed(1)} with the long draw`);
    expect(long).toBeLessThan(today * 0.9);
  });

  it('roots her while the view is in; walking, the bow is only drawn, as today', () => {
    const r = range([30]);
    r.press(), r.step({ attack: true, my: -1 }, READY + 0.5);
    expect(sighted(r.h)).toBe(false);
    expect(r.h.y).toBeLessThan(99);
    r.step({ attack: true }, 0.1);
    expect(sighted(r.h)).toBe(true);
    const [x, y] = [r.h.x, r.h.y];
    r.step({ attack: true, mx: 1 }, 1);
    expect([r.h.x, r.h.y]).toEqual([x, y]);
    // (The stick turns nothing; the aim does.)
    expect(r.h.fx).toBeCloseTo(0);
    r.step({ attack: true, ax: 1, ay: -1 }, 0.1);
    expect(r.h.fx).toBeCloseTo(Math.SQRT1_2);
  });

  it('a dodge breaks it and gives nothing back', () => {
    const r = range([30]);
    r.press(), r.step({ attack: true }, READY - 0.3);
    expect(sightK(r.h)).toBeGreaterThan(0.7);
    r.step({ attack: true, rollSeq: 1, my: 1 }, 0.1);
    expect(r.h.act).toBe('roll');
    r.step({ attack: true, rollSeq: 1 }, 2.5);
    expect(r.h.act).toBe('idle');
    expect(sightK(r.h)).toBe(0);
    expect(r.room.bolts).toHaveLength(0);
    expect(lost(r.es[0])).toBe(0);
  });

  it('a goblin at 8 tiles reaches her if she stands for it', () => {
    const r = range([8], true);
    r.es[0].alert = true;
    r.press(), r.step({ attack: true }, READY);
    expect(r.h.hp).toBeLessThan(9999);
    expect(r.evs.some((e) => e.k === 'longready')).toBe(false);
  });

  it('is the longbow\'s alone, and only in the valley', () => {
    const s = range([30], false, 'shortbow');
    s.press(), s.step({ attack: true }, 5);
    expect(sighted(s.h)).toBe(false);
    const r = range([30]);
    r.room.map.vale = undefined;
    r.press(), r.step({ attack: true }, READY + 0.5);
    expect(sighted(r.h)).toBe(false);
  });

  it('nobody she can reach is a statue: they are awake while she looks and as it flies, and what it hits comes for her', () => {
    const r = range([own * 2 - 3, 80], true);
    // (Bent over something, so it stands where it is till it knows better.)
    r.es[0].feeding = true;
    r.step({}, 0.2);
    expect(r.es[0].dozing).toBe(true);
    r.press(), r.step({ attack: true }, READY + 0.08);
    expect(r.es[0].dozing).toBe(false);
    expect(r.es[1].dozing).toBe(true);
    // (A friend's screen is told of them that far off too.)
    expect(ringOf(r.room, 'me')).toBeGreaterThan(own * 2);
    r.step({}, 1.6);
    expect(lost(r.es[0])).toBeGreaterThan(0);
    r.step({}, 11);
    expect(Math.hypot(r.es[0].x - r.h.x, r.es[0].y - r.h.y)).toBeLessThan(20);
  });

  it('the mark knows how far it goes', () => {
    const r = range([30]), was = armsOf(r.room.map, r.h).hold;
    r.press(), r.step({ attack: true }, READY);
    const now = armsOf(r.room.map, r.h);
    expect(now.hold.reach).toBeGreaterThan(was.reach * 1.9);
    expect(now.hold.speed).toBeCloseTo(was.speed * LONG_DRAW.speed);
  });
});
