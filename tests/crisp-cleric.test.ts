import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { noteKneels } from '../src/client/kneel';
import { REACH, hungOf, type ClericKit } from '../src/client/three/crisp/clericarms';
import { BLOWS_C, LET_GO, SMITE, TURN, WHIRL } from '../src/client/three/crisp/clericblows';
import { EASY_C, FALLEN_C, LIGHT_UP, OVER, READY_C } from '../src/client/three/crisp/clerickeys';
import { CLERIC_PAINTS, clericPaints } from '../src/client/three/crisp/clericpaint';
import { rites } from '../src/client/three/crisp/clericskills';
import { CrispCleric } from '../src/client/three/crisp/crispcleric';
import { Walker } from '../src/client/three/crisp/gait';
import { V } from '../src/client/three/crisp/kit';
import type { Now } from '../src/client/three/crisp/knightmoves';
import { copyP, newPose } from '../src/client/three/crisp/pose';
import { CHAIN, CHARGE, CLASS_KITS, LIGHT, SANCTUARY, WEAPONS } from '../src/shared/tuning';
import { currentSwing, newHero } from '../src/sim/hero';
import type { Hero } from '../src/sim/types';

// (The switch reads the page's address and pulls in its art: only its numbers are wanted here.)
vi.mock('../src/client/three/crisp/crispon', () => ({ CRISP: true, CRISP_LAYER: 5, UNDRAWN_LAYER: 6, GRID: { ppu: 20, ox: 0, oy: 0 } }));
vi.mock('../src/client/three/camera3d', () => ({ PITCH: (36.87 * Math.PI) / 180 }));

const KITS = CLASS_KITS.HEALER as ClericKit[], HAND = V(0, -0.315, 0), SIZE = 1.14;
/** A Cleric played a beat at a time, as crispheroes.ts plays him. */
class Play {
  readonly b: CrispCleric;
  readonly h: Hero;
  readonly p = newPose();
  private was = newPose();
  private walk = new Walker();
  now = 50;
  constructor(readonly kit: ClericKit) {
    (this.b = new CrispCleric(kit)), (this.h = Object.assign(newHero('t', 0, 0), { weapon: kit, fx: 0, fy: -1 }));
    this.beat({ act: 'idle', actT: 0 });
  }
  beat(h: Partial<Hero>, dt = 1 / 60, first = false, v = 3): this {
    if (first) copyP(this.was, this.p);
    Object.assign(this.h, h), (this.now += dt);
    if (this.h.moving) this.h.y -= v * dt;
    this.walk.move(this.h.x, this.h.y, Math.PI, SIZE, dt, 3.1, this.h.moving);
    const n: Now = { h: this.h, u: {}, walk: this.walk, full: 3.1, now: this.now, peace: false, swing: () => currentSwing(this.h), was: this.was }, key = this.b.moves.pose(this.p, n);
    expect(key, `${this.kit} ${this.h.act}`).not.toBe('');
    this.b.stand(this.h.x, 0, this.h.y, Math.PI, SIZE, 1), this.b.pose(this.p);
    this.b.blow(this.h.x, 0, this.h.y, Math.PI, this.now, dt, this.h.moving ? v : 0, 0, 1);
    return this;
  }
  /** `act` from its start for `t` seconds; `each` looks in after every beat. */
  run(h: Partial<Hero>, t: number, each?: (at: number) => void, v?: number): this { for (let k = 0; k <= Math.round(t * 60); k++) this.beat({ ...h, actT: k / 60 }, 1 / 60, !k, v), each?.(k / 60); return this; }
  fist(s: 'R' | 'L') { return HAND.clone().applyMatrix4(this.b.g['fa' + s].matrix); }
  /** How far the right hand is off the weapon's own line. */
  off() { const w = this.b.g.sw, along = V(0, 1, 0).applyQuaternion(w.quaternion), d = this.fist('R').sub(w.position); return d.addScaledVector(along, -d.dot(along)).length(); }
  end() { const p = this.b.chain.p; return p[p.length - 1]; }
}
const full = (k: ClericKit) => (WEAPONS[k].draw ?? 1) - CHARGE.start;
const DOWN: Partial<Hero> = { act: 'down' };
/** Everything he does that has a pose of his own, one after another. */
function everything(e: Play, each: (say: string) => void): void {
  const go = (say: string, h: Partial<Hero>, t: number, v?: number) => e.run({ moving: false, blocking: false, slide: false, heavy: false, ...h }, t, () => each(`${e.kit} ${say}`), v);
  go('at ease', { act: 'idle' }, 0.5), go('running', { act: 'idle', moving: true }, 0.8);
  WEAPONS[e.kit].combo.forEach((s, combo) => go('blow ' + combo, { act: 'attack', combo }, s.windup + s.active + s.recover));
  go('held', { act: 'charge' }, full(e.kit) * 1.3), go('held, walking', { act: 'charge', moving: true }, 0.5, 1.5), go('let go', { act: 'attack', heavy: true, power: 1 }, 0.7);
  go('light', { act: 'idle', blocking: true }, 0.4), go('sanctuary', { act: 'throw', relic: 'sanctuary' }, SANCTUARY.windup + SANCTUARY.recover), go('chain', { act: 'throw', relic: 'chain' }, CHAIN.windup + CHAIN.recover), go('open', { act: 'throw', relic: 'light' }, LIGHT.windup + LIGHT.recover);
  go('roll', { act: 'roll', rollDx: 0, rollDy: -1, moving: true }, WEAPONS[e.kit].dodge.time, 5.6), go('hurt', { act: 'hurt', actDur: 0.25 }, 0.25), go('down', DOWN, 1), go('up', { act: 'idle' }, 1);
}

describe('the crisp Cleric', () => {
  it('has what he fights with in his right hand, whatever he does', () => {
    for (const kit of KITS) { const e = new Play(kit); everything(e, (say) => e.b.gear.at === 'hand' && e.b.gear.over >= 1 && expect(e.off(), say).toBeLessThan(0.03)); }
  });

  it('hangs the censer and the ball on a real chain: it never stretches, never parts from his hand, never passes through him or the floor', () => {
    for (const kit of KITS) {
      const e = new Play(kit), s = hungOf(kit), { p } = e.b.chain, inv = new THREE.Matrix4(), q = V();
      everything(e, (say) => {
        for (let i = 1; i < p.length; i++) expect(p[i].distanceTo(p[i - 1]), `${say}: link ${i}`).toBeCloseTo(i > s.links ? s.drop : s.link, 5);
        const held = kit === 'flail' ? V(0, -REACH.flail.tip, 0).applyMatrix4(e.b.g.sw.matrix) : e.fist('L');
        expect(p[0].distanceTo(held), say).toBeLessThan(0.02);
        for (const o of p) expect(Number.isFinite(o.x + o.y + o.z), say).toBe(true);
        expect(e.end().y, say).toBeGreaterThan(-0.05);
        q.copy(e.end()).applyMatrix4(inv.copy(e.b.g.ch.matrix).invert());
        if (q.y > 0 && q.y < 0.35) expect(Math.hypot(q.x, q.z), say).toBeGreaterThan(0.2);
      });
    }
  });

  it('lets it hang straight when he stands, and lag behind him when he sets off', () => {
    for (const kit of KITS) {
      const e = new Play(kit).run({ act: 'idle' }, 1.5), { p } = e.b.chain, across = () => Math.hypot(e.end().x - p[0].x, e.end().z - p[0].z);
      if (kit !== 'flail') expect(across(), kit).toBeLessThan(0.12); // (The ball lies against his back.)
      expect(p[0].y - e.end().y, kit).toBeGreaterThan(e.b.chain.long * 0.8);
      const before = e.end().z - p[0].z;
      for (let i = 0; i < 6; i++) e.beat({ moving: true });
      expect(e.end().z - p[0].z, kit).toBeLessThan(before);
    }
  });

  it('throws the ball, or the censer, out at the end of its chain while the room has the blow landing', () => {
    for (const [kit, combo] of [['flail', 0], ['flail', 1], ['censer', 2]] as const) {
      const e = new Play(kit).run({ act: 'idle' }, 0.4), s = WEAPONS[kit].combo[combo];
      let far = 0, wide = [9, -9];
      e.run({ act: 'attack', heavy: false, combo }, s.windup + s.active, (t) => { if (t >= s.windup) (far = Math.max(far, e.end().z)), (wide = [Math.min(wide[0], e.end().x), Math.max(wide[1], e.end().x)]); });
      expect(far, `${kit} ${combo} ahead`).toBeGreaterThan(0.95), expect(wide[1] - wide[0], `${kit} ${combo} across`).toBeGreaterThan(1);
    }
  });

  it('takes his time from the room: the mace down as the slam lands, levelled at the one he means as the smite goes', () => {
    const e = new Play('mace'), s = WEAPONS.mace.combo[2], head = () => V(0, -REACH.mace.tip, 0).applyMatrix4(e.b.g.sw.matrix);
    let up = 0;
    e.run({ act: 'attack', heavy: false, combo: 2 }, s.windup + s.active, (t) => { if (t < s.windup) up = Math.max(up, head().y); });
    expect(up).toBeGreaterThan(1.9), expect(head().y).toBeLessThan(0.7), expect(head().z).toBeGreaterThan(0.9);
    e.run({ act: 'charge' }, full('mace') * 1.1), expect(head().y).toBeGreaterThan(2.2), expect(e.p.face[0]).toBeGreaterThan(0.9);
    e.run({ act: 'attack', heavy: true, power: 1 }, WEAPONS.mace.heavy.windup + 0.01);
    expect(head().clone().sub(e.fist('R')).normalize().z).toBeGreaterThan(0.85), expect(head().x).toBeLessThan(-0.2);
  });

  it('marks where light leaves him for the effects: the mace\'s head, the sword\'s point, the ball; the censer or his palm for a skill', () => {
    for (const kit of KITS) {
      const e = new Play(kit).run({ act: 'charge' }, 0.3), mark = new THREE.Object3D(), seen = V(), at = () => { e.b.lead({ bladeTip: mark }), mark.getWorldPosition(seen); return seen.clone().applyMatrix4(e.b.root.matrix.clone().invert()); };
      new THREE.Group().add(mark);
      expect(at().distanceTo(kit === 'flail' ? e.end() : V(0, -REACH[kit].tip, 0).applyMatrix4(e.b.g.sw.matrix)), kit).toBeLessThan(1e-4);
      e.run({ act: 'throw', relic: 'light' }, LIGHT.windup);
      expect(at().distanceTo(e.fist('L')), kit).toBeLessThan(kit === 'flail' ? 0.12 : e.b.chain.long + 0.03);
    }
  });

  it('keeps his feet on the ground, not in it', () => {
    for (const kit of KITS) {
      const e = new Play(kit), down = (say: string) => { for (const f of [e.p.fL, e.p.fR]) expect(f[1], say).toBeLessThan(0.02), expect(f[1], say).toBeGreaterThanOrEqual(0); };
      down(kit + ' at ease');
      for (let i = 0; i < 50; i++) e.beat({ moving: true });
      e.run({ moving: false }, 0.2), down(kit + ' stopped'), e.run({ blocking: true }, 0.4), down(kit + ' light up'), e.run({ blocking: false, act: 'charge' }, 1), down(kit + ' held');
    }
  });

  it('is driven down by a blow on the light he holds up, and stands up under it again', () => {
    for (const kit of KITS) {
      const e = new Play(kit).run({ blocking: true, stamina: 100 }, 0.6), stood = e.p.pel[1], held = e.p.hL[1];
      expect(held, kit).toBeGreaterThan(1.7);
      e.beat({ stamina: 80 }), e.run({}, 0.06), expect(e.p.pel[1], kit).toBeLessThan(stood - 0.1), expect(e.p.hL[1], kit).toBeLessThan(held - 0.12);
      e.run({}, 0.5), expect(e.p.pel[1], kit).toBeCloseTo(stood, 1);
      // (Faith going slowly, as it does covering a friend, is no blow.)
      for (let i = 0; i < 20; i++) e.beat({ stamina: e.h.stamina - 0.2 }), expect(e.p.pel[1], kit).toBeGreaterThan(stood - 0.03);
    }
  });

  it('kneels over a friend who is out, turned to them, and gets up when it is done', () => {
    for (const kit of KITS) for (const [dx, dy] of [[0.9, 0], [-0.7, -0.6], [0, -1]]) {
      const e = new Play(kit), friend = { ...e.h, id: 'f', x: dx, y: dy, act: 'down', out: true, riseBy: 't', riseAt: e.now } as Hero, say = `${kit} ${dx},${dy}`;
      e.run({ act: 'idle' }, 1, () => noteKneels([e.h, friend], e.now));
      expect(e.p.pel[1], say).toBeLessThan(0.6);
      // (He faces up the screen: his own right is the screen's right, -x of his.)
      const out = V(e.p.hL[0], 0, e.p.hL[2]).normalize(), to = V(-dx, 0, -dy).normalize();
      expect(out.dot(to), say).toBeGreaterThan(0.8);
      noteKneels([], e.now), e.run({}, 0.4), expect(e.p.pel[1], say).toBeGreaterThan(0.8);
    }
  });

  it('never writes on the keys', () => {
    const keys = [EASY_C, READY_C, LIGHT_UP, OVER, FALLEN_C, BLOWS_C, SMITE, WHIRL, TURN, LET_GO, ...KITS.map(rites)], before = JSON.stringify(keys);
    for (const kit of KITS) everything(new Play(kit), () => {});
    expect(JSON.stringify(keys)).toBe(before);
  });

  it('wears his looks and a dye as paints in the same order, his metal and his light his own, and stays light', () => {
    for (const look of [0, 1, 2]) expect(clericPaints(look).length).toBe(CLERIC_PAINTS.length);
    const red = clericPaints(0, { dye: 1, edge: 0, cut: 0 }), pale = clericPaints(0, { dye: 5, edge: 0, cut: 0 });
    expect(red[0].t[2] >> 16).toBeGreaterThan(2.5 * ((red[0].t[2] >> 8) & 255));
    expect(red.map((r, i) => (r === CLERIC_PAINTS[i] ? -1 : i)).filter((i) => i >= 0)).toEqual([0, 1, 4]), expect(pale.slice(2)).toEqual(CLERIC_PAINTS.slice(2));
    expect(clericPaints(0, { dye: 1, edge: 0, cut: 0 })).toBe(red);
    for (const kit of KITS) for (const look of [0, 1, 2]) expect(new CrispCleric(kit, undefined, look).shape.geo.index!.count / 3).toBeLessThan(8500);
  });
});
