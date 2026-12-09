/** The claws (docs/design/leap-counter-claws.md): bleed stacks, the pounce, and staying under the daggers from behind. */
import { describe, expect, it } from 'vitest';
import { collide } from '../src/shared/arena';
import { CLAWS } from '../src/shared/claws';
import { HERO, SKEWER, TICK, WEAPONS } from '../src/shared/tuning';
import { ArenaRoom } from '../src/sim/room';
import { clawStruck, hamstrung } from '../src/sim/claws';
import { chargeFull } from '../src/sim/hero';
import { newEnemy } from '../src/sim/enemies';
import { NO_INTENT, type Enemy, type FightEvent, type Intent } from '../src/sim/types';

type Spec = { y: number; kind?: 'scrapper' | 'butcher'; variant?: string };

/** One goblin or more standing still facing south (toward a hero at (9, 9) facing north). */
function arena(ys: (number | Spec)[], hero: { x?: number; y?: number } = {}) {
  const specs: Spec[] = ys.map((y) => (typeof y === 'number' ? { y } : y));
  const room = new ArenaRoom(1, { scrappers: false, props: false });
  const h = room.join('me');
  Object.assign(h, { weapon: 'rapier', x: 9, y: 9, fx: 0, fy: -1, ...hero });
  const es = specs.map((s, i) => Object.assign(newEnemy(10 + i, s.kind ?? 'scrapper', 9, s.y), { cooldown: 99, hp: 600, maxHp: 600, alert: true, fx: 0, fy: 1, respawns: false }, s.variant ? { variant: s.variant } : {}) as Enemy);
  room.enemies = es;
  let seq = 0;
  const run = (s: number, i: Partial<Intent> = {}): FightEvent[] => {
    const out: FightEvent[] = [];
    room.setIntent('me', { ...NO_INTENT, ay: -1, ...i });
    for (let k = 0; k < Math.round(s / TICK); k++) {
      room.step();
      out.push(...room.events);
      es.forEach((e, j) => Object.assign(e, { x: 9, y: specs[j].y, fx: 0, fy: 1, kvx: 0, kvy: 0, cooldown: 99 }));
    }
    return out;
  };
  const tap = (s: number) => (seq++, [...run(0.05, { attackSeq: seq, attack: true }), ...run(s, { attackSeq: seq, attack: false })]);
  const loose = (hold: number, after: number) => (seq++, [...run(hold, { attackSeq: seq, attack: true }), ...run(after, { attackSeq: seq, attack: false })]);
  return { room, h, es, e: es[0], run, tap, loose };
}
const lost = (e: Enemy) => e.maxHp - e.hp;
const full = () => chargeFull(WEAPONS.rapier);

describe('the claws', () => {
  it("are the Rogue's, in the old rapier's id, with a pounce on the hold", () => {
    expect(WEAPONS.rapier.name).toBe('CLAWS');
    expect(WEAPONS.rapier.cls).toBe('ROGUE');
    expect(WEAPONS.rapier.combo.length).toBe(3);
    expect(WEAPONS.rapier.combo.every((s) => s.claws)).toBe(true);
    expect(WEAPONS.rapier.heavy.pounce).toBe(true);
    expect(WEAPONS.rapier.backstab).toBe(1.75);
  });

  it('every cut adds a bleed stack, up to 5, and every cut starts the 3 s again', () => {
    const { room, h, e } = arena([8]);
    const w = { now: 10, ev: [] as FightEvent[] } as Parameters<typeof clawStruck>[3];
    const s = WEAPONS.rapier.combo[0];
    for (let i = 1; i <= 7; i++) {
      (w.now = 10 + i * 0.4), clawStruck(h, e, s, w);
      expect(e.bleedStacks).toBe(Math.min(i, CLAWS.bleed.most));
      expect(e.bleedUntil).toBeCloseTo(w.now + CLAWS.bleed.time, 6);
    }
    expect(room.enemies[0].bleedPer).toBe(CLAWS.bleed.perTick);
  });

  it('a nest does not bleed, and a cut that is not a claw leaves no stack', () => {
    const { h, e } = arena([8]);
    const w = { now: 5, ev: [] as FightEvent[] } as Parameters<typeof clawStruck>[3];
    clawStruck(h, Object.assign(e, { kind: 'nest' as const }), WEAPONS.rapier.combo[0], w);
    expect(e.bleedStacks).toBeUndefined();
    clawStruck(h, Object.assign(e, { kind: 'scrapper' as const }), WEAPONS.daggers.combo[0], w);
    expect(e.bleedStacks).toBeUndefined();
  });

  it('tapped on a goblin it bleeds, stacks, ticks for more than the cuts, and wears off', () => {
    const { e, tap, run } = arena([8.2]);
    tap(0.3), tap(0.3), tap(0.3);
    expect(e.bleedStacks).toBeGreaterThanOrEqual(2);
    const before = e.hp;
    run(1);
    expect(before - e.hp).toBeGreaterThanOrEqual(Math.round(CLAWS.bleed.perTick * 2) * 2 - 1);
    run(CLAWS.bleed.time + 0.5);
    expect(e.bleedStacks).toBeUndefined();
  });

  it("a shield-bearer's board stops the cut, and the bleed with it, from the front", () => {
    const { e, tap } = arena([8.2], undefined);
    Object.assign(e, { variant: 'shield' });
    tap(0.4);
    expect(e.bleedStacks).toBeUndefined();
  });

  it('from behind, a goblin stays under the daggers (bleed included), and head on bleed is most of what it does', () => {
    const per = (id: 'daggers' | 'rapier', mult: number) => {
      const c = WEAPONS[id].combo, t = c.reduce((a, s) => a + s.windup + s.active + s.recover, 0);
      return (c.reduce((a, s) => a + s.dmg, 0) * mult) / t;
    };
    const bleed = Math.round(CLAWS.bleed.perTick * CLAWS.bleed.most) / SKEWER.every;
    const clawsBehind = per('rapier', WEAPONS.rapier.backstab!) + bleed, daggersBehind = per('daggers', WEAPONS.daggers.backstab!);
    expect(clawsBehind).toBeLessThan(daggersBehind);
    expect(clawsBehind).toBeLessThan(daggersBehind * 0.75);
    expect(bleed).toBeGreaterThan(per('rapier', WEAPONS.rapier.front!));
  });
});

describe('the pounce', () => {
  it('lands behind the goblin meant, facing its back, and the cut counts as from behind', () => {
    const { h, e, loose } = arena([6]);
    const ev = loose(full() + 0.4, 1);
    expect(ev.some((x) => x.k === 'pounce')).toBe(true);
    expect(h.y).toBeLessThan(e.y - e.radius);
    expect(Math.abs(h.x - e.x)).toBeLessThan(0.3);
    // (Facing its back as it lands; the test's stick turns him again once the cut is done.)
    const land = ev.find((x) => x.k === 'land');
    expect(land && 'dy' in land && land.dy! > 0.9).toBe(true);
    expect(Math.hypot(h.x - e.x, h.y - e.y)).toBeLessThan(e.radius + HERO.radius + 0.6);
    expect(ev.some((x) => x.k === 'hit' && x.on === 'enemy' && x.backstab)).toBe(true);
    expect(lost(e)).toBeGreaterThan(0);
  });

  it('is in the air about 0.3 s, untouchable, and never lands in a wall', () => {
    const { h, e, run, room } = arena([0.9], { y: 5 });
    run(full() + 0.4, { attackSeq: 1, attack: true });
    run(0.1, { attackSeq: 1, attack: false });
    expect(h.pounce).toBeDefined();
    expect(h.act).toBe('roll');
    run(0.6);
    const p = { x: h.x, y: h.y, z: h.z ?? 0, kvx: 0, kvy: 0 };
    collide(p, HERO.radius);
    expect(Math.hypot(p.x - h.x, p.y - h.y)).toBeLessThan(0.05);
    expect(h.pounce).toBeUndefined();
    expect(e.hp).toBeLessThanOrEqual(e.maxHp);
    expect(room.heroes[0]).toBe(h);
  });

  it('on the white flash a small goblin is knocked down and a big one staggers', () => {
    const small = arena([6]);
    small.loose(full() + 0.02, 0.5);
    expect(small.e.act).toBe('stunned');
    const big = arena([6, 40], undefined);
    Object.assign(big.es[0], { kind: 'butcher' as const });
    big.es.pop();
    big.loose(full() + 0.02, 0.5);
    expect(['flinch', 'stunned']).toContain(big.e.act);
    // Let go late, past the flash, no knockdown.
    const late = arena([6]);
    late.loose(full() + 0.5, 0.5);
    expect(late.e.act).not.toBe('stunned');
  });

  it('with nothing to pounce at it springs ahead, about 3 tiles', () => {
    const { h, loose } = arena([]);
    loose(full() + 0.4, 0.8);
    expect(9 - h.y).toBeGreaterThan(2.4);
    expect(9 - h.y).toBeLessThan(3.2);
  });

  it('let go before the full draw, nothing goes', () => {
    const { h, loose } = arena([6]);
    const ev = loose(0.3, 0.8);
    expect(ev.some((x) => x.k === 'pounce')).toBe(false);
    expect(h.y).toBeGreaterThan(8.5);
  });
});

describe('rupture and hamstring', () => {
  /** Held to the flash, `stacks` claw bleeds put on the goblin, then let go onto it. */
  const pounceOn = (stacks: number) => {
    const a = arena([6]), t = a.room.time;
    a.run(full() + 0.02, { attackSeq: 1, attack: true });
    Object.assign(a.e, { bleedStacks: stacks, bleedPer: CLAWS.bleed.perTick, bleedUntil: a.room.time + CLAWS.bleed.time, bleedNext: a.room.time + SKEWER.every });
    const hp = a.e.hp, ev = a.run(0.6, { attackSeq: 1, attack: false });
    return { ...a, ev, hp, t };
  };

  it('a pounce on full stacks bursts them: one big hit, a stagger, and the stacks gone', () => {
    const { e, ev, hp } = pounceOn(CLAWS.bleed.most);
    expect(ev.some((x) => x.k === 'rupture')).toBe(true);
    const burst = ev.find((x) => x.k === 'hit' && x.on === 'enemy' && x.src === 'rupture');
    expect(burst && 'n' in burst && burst.n).toBeGreaterThanOrEqual(CLAWS.rupture.bonus + Math.round(CLAWS.bleed.perTick * CLAWS.bleed.most) * 4);
    // (No more than every tick of a fresh 3 s at full stacks, plus the bonus.)
    expect(burst && 'n' in burst && burst.n).toBeLessThanOrEqual(CLAWS.rupture.bonus + Math.round(CLAWS.bleed.perTick * CLAWS.bleed.most) * (CLAWS.bleed.time / SKEWER.every));
    expect(hp - e.hp).toBeGreaterThanOrEqual(CLAWS.rupture.bonus + 30);
    expect(e.bleedStacks).toBeUndefined();
    expect(['flinch', 'stunned']).toContain(e.act);
  });

  it('with fewer stacks the pounce cuts as ever and adds one', () => {
    const { e, ev } = pounceOn(CLAWS.bleed.most - 1);
    expect(ev.some((x) => x.k === 'rupture')).toBe(false);
    expect(e.bleedStacks).toBe(CLAWS.bleed.most);
  });

  it('claw stacks slow a goblin a share a stack, never a boss, and wear off', () => {
    const { e } = arena([6]);
    expect(hamstrung(e, 10)).toBe(1);
    Object.assign(e, { bleedStacks: 2, bleedPer: CLAWS.bleed.perTick, bleedUntil: 13 });
    expect(hamstrung(e, 10)).toBeCloseTo(1 - 2 * CLAWS.hamstring.per, 6);
    e.bleedStacks = 5;
    expect(hamstrung(e, 10)).toBeCloseTo(1 - CLAWS.hamstring.most, 6);
    expect(hamstrung(e, 14)).toBe(1);
    expect(hamstrung(Object.assign({}, e, { boss: {} as Enemy['boss'] }), 10)).toBe(1);
  });

  it('a hamstrung goblin walks slower', () => {
    const walked = (stacks: number) => {
      const room = new ArenaRoom(1, { scrappers: false, props: false });
      const h = room.join('me');
      Object.assign(h, { x: 9, y: 2 });
      const e = Object.assign(newEnemy(10, 'scrapper', 9, 12), { cooldown: 99, alert: true, fx: 0, fy: -1, respawns: false }) as Enemy;
      room.enemies = [e];
      for (let k = 0; k < Math.round(0.8 / TICK); k++) {
        if (stacks) Object.assign(e, { bleedStacks: stacks, bleedPer: CLAWS.bleed.perTick, bleedUntil: room.time + 1, bleedNext: room.time + 1, hp: e.maxHp });
        room.setIntent('me', NO_INTENT), room.step();
      }
      return 12 - e.y;
    };
    const plain = walked(0), lame = walked(5);
    expect(plain).toBeGreaterThan(0.5);
    expect(lame).toBeLessThan(plain * 0.9);
    expect(lame).toBeGreaterThan(plain * 0.7);
  });
});
