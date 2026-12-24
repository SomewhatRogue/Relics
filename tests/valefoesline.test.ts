// THE SHIELD LINE (sim/valeline.ts; numbers: shared/vale/foes.ts LINE): docs/design/far-and-near.md, 3.
import { describe, expect, it } from 'vitest';
import { TICK, WEAPONS } from '../src/shared/tuning';
import { LINE } from '../src/shared/vale/foes';
import { shoot, stepBolt } from '../src/sim/bolts';
import { damage } from '../src/sim/damage';
import type { World } from '../src/sim/elements';
import { NO_INTENT, type Enemy } from '../src/sim/types';
import { inLine } from '../src/sim/valeline';
import { run } from './foeyard';
import { noSpread } from './nospread';
import { foe, openField } from './valeyard';

noSpread();
function yard(seed = 5, heroes: Parameters<typeof openField>[1] = [['me', 50, 60]]) {
  const f = openField([foe('rank', 50, 42), foe('rank', 50, 42), foe('rank', 50, 42), foe('rankbow', 50, 40), foe('rankbow', 50, 40)], heroes, { seed });
  for (const h of f.hs) Object.assign(h, { hp: 9999, maxHp: 9999 });
  return { ...f, ranks: f.room.enemies.slice(0, 3), bows: f.room.enemies.slice(3) };
}
/** How far any of them is off a straight line, and how far apart the next ones are. */
function shape(ranks: Enemy[]) {
  const e = ranks[0], along = (o: Enemy) => (o.x - e.x) * -e.fy + (o.y - e.y) * e.fx, out = (o: Enemy) => (o.x - e.x) * e.fx + (o.y - e.y) * e.fy, a = ranks.map(along).sort((p, q) => p - q);
  return { out: Math.max(...ranks.map(out)) - Math.min(...ranks.map(out)), gaps: a.slice(1).map((v, i) => v - a[i]) };
}
/** An arrow loosed full from `h` at `to`; who it hurt. */
function arrow(f: ReturnType<typeof yard>, to: { x: number; y: number }): Enemy[] {
  const { room, h } = f, l = Math.hypot(to.x - h.x, to.y - h.y), was = room.enemies.map((e) => e.hp);
  Object.assign(h, { weapon: 'longbow', heavy: true, power: 1, perfect: false, fx: (to.x - h.x) / l, fy: (to.y - h.y) / l });
  const b = shoot(h, { ...WEAPONS.longbow.heavy, range: 40 }, ''), w = { heroes: [h], enemies: room.enemies, javelins: [], props: [], now: room.time, ev: [] } as unknown as World;
  for (let i = 0; i < 90 && stepBolt(b, w, TICK); i++);
  return room.enemies.filter((e, i) => e.hp < was[i]);
}

describe('the line', () => {
  it('walks abreast up to a hero, archers behind, closed up all the way', () => {
    const { room, h, ranks, bows } = yard();
    run(room, 1);
    for (let i = 0; i < 12; i++) {
      const y = ranks[1].y;
      run(room, 0.5);
      const s = shape(ranks);
      expect(s.out).toBeLessThan(0.15);
      for (const g of s.gaps) expect(Math.abs(g - LINE.gap)).toBeLessThan(0.15);
      expect((ranks[1].y - y) / 0.5).toBeLessThan(LINE.pace + 0.1);
      for (const b of bows) expect(b.y).toBeLessThan(ranks[1].y - 1.5);
    }
    expect(h.y - ranks[1].y).toBeLessThan(9);
  });

  it('arrows from the front stop at the boards, and the archers behind them are safe; from the side they are not', () => {
    const f = yard();
    run(f.room, 2);
    for (const e of [...f.ranks, ...f.bows]) expect(arrow(f, e)).toEqual([]);
    Object.assign(f.h, { x: f.bows[0].x - 8, y: f.bows[0].y });
    expect(arrow(f, f.bows[0]).length).toBeGreaterThan(0);
    Object.assign(f.h, { x: f.ranks[1].x, y: f.ranks[1].y - 6 });
    f.bows.forEach((b) => (b.x += 9));
    expect(arrow(f, f.ranks[1])).toContain(f.ranks[1]);
  });

  it('turns slowly, all together: someone going round it close gets behind it', () => {
    const { room, h, ranks } = yard();
    run(room, 5);
    let behind = 0;
    for (let i = 0; i < 6 / TICK; i++) {
      const c = ranks[1], a = Math.atan2(h.y - c.y, h.x - c.x), have = Math.atan2(c.fy, c.fx);
      const r = Math.hypot(h.x - c.x, h.y - c.y);
      room.setIntent('me', { ...NO_INTENT, mx: -Math.sin(a) + Math.cos(a) * (r > 5 ? -0.6 : 0.2), my: Math.cos(a) + Math.sin(a) * (r > 5 ? -0.6 : 0.2) });
      room.step();
      const turned = Math.atan2(c.fy, c.fx) - have;
      if (c.act === 'chase' && ranks.every((e) => e.act === 'chase')) expect(Math.abs(Math.atan2(Math.sin(turned), Math.cos(turned)))).toBeLessThan(LINE.turn * TICK * 3);
      if (((h.x - c.x) * c.fx + (h.y - c.y) * c.fy) / r < 0) behind++;
    }
    expect(behind * TICK).toBeGreaterThan(1);
  });

  it('one down: the other two close up, or break and charge, by the room\'s dice', () => {
    const seen = new Set<number>();
    for (let seed = 1; seed <= 12; seed++) {
      const { room, ranks } = yard(seed);
      run(room, 2);
      damage(ranks[1], 999, room.time, []);
      run(room, 2);
      const left = [ranks[0], ranks[2]], n = left[0].line!.n;
      seen.add(n);
      if (n === 2) expect(Math.abs(shape(left).gaps[0] - LINE.gap)).toBeLessThan(0.2);
      else expect(left.some(inLine)).toBe(false);
    }
    expect(seen).toEqual(new Set([0, 2]));
  });

  it('one alone breaks', () => {
    const { room, ranks } = yard();
    run(room, 1);
    damage(ranks[0], 999, room.time, []), damage(ranks[1], 999, room.time, []);
    run(room, 0.2);
    expect(inLine(ranks[2])).toBe(false);
  });

  it('fire at their feet breaks it for good', () => {
    const { room, h, ranks } = yard();
    run(room, 1);
    room.slicks.push({ id: 900, x: ranks[1].x, y: ranks[1].y + 1, r: 1.4, until: room.time + 8, lit: room.time });
    run(room, 1.5);
    expect(ranks.every((e) => e.line?.n === 0)).toBe(true);
    const y = ranks.map((e) => e.y);
    run(room, 1.5);
    expect(Math.max(...ranks.map((e, i) => (e.y - y[i]) / 1.5))).toBeGreaterThan(LINE.pace);
    void h;
  });

  it('the archers shoot past their own shields, and one shield strikes at a time, never in a pack rush', () => {
    const { room, h, ranks } = yard();
    let shots = 0, most = 0;
    run(room, 25, () => {
      shots += room.events.filter((x) => x.k === 'impact' && x.kind === 'shot').length;
      most = Math.max(most, ranks.filter((e) => e.act === 'attack').length);
      expect(ranks.some((e) => e.rushTo || e.attack?.rush)).toBe(false);
      room.setIntent('me', { ...NO_INTENT, mx: Math.sin(room.time * 3) });
      return false;
    });
    expect(shots).toBeGreaterThan(3);
    expect(most).toBe(1);
    expect(ranks.every((e) => e.hp === e.maxHp)).toBe(true);
    expect(h.hp).toBeLessThan(9999);
  });

  it('stands in rank while it has seen nobody', () => {
    const { room, ranks } = yard(5, [['me', 50, 95]]);
    Object.assign(room.heroes[0], { x: 50, y: 74, sneaking: true });
    run(room, 6);
    expect(ranks.every((e) => e.alert === false)).toBe(true);
    expect(shape(ranks).out).toBeLessThan(0.05);
    damage(ranks[0], 1, room.time, []);
    run(room, 0.3);
    expect(ranks.every(inLine)).toBe(true);
  });
});
