import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { FLICKS, STAFF_HOLDS, SWEEP, WAND_HOLD } from '../src/client/three/crisp/castkeys';
import { CrispMage } from '../src/client/three/crisp/crispmage';
import { Walker } from '../src/client/three/crisp/gait';
import { V } from '../src/client/three/crisp/kit';
import type { Now } from '../src/client/three/crisp/knightmoves';
import { ENDS, STAFF_FOOT } from '../src/client/three/crisp/magearms';
import { EASY_M, FALLEN_M, READY_M } from '../src/client/three/crisp/magekeys';
import { MAGE_PAINTS, magePaints } from '../src/client/three/crisp/magepaint';
import { copyP, newPose } from '../src/client/three/crisp/pose';
import { BLADES, BLADE_HOLD, gestures } from '../src/client/three/crisp/skillkeys';
import { CHARGE, FIRE_RING, GRASP, MAGE_KITS, TETHER, WEAPONS, type Element, type MageKit } from '../src/shared/tuning';
import { currentSwing, newHero } from '../src/sim/hero';
import type { Hero } from '../src/sim/types';

// (The switch reads the page's address and pulls in its art: only its numbers are wanted here.)
vi.mock('../src/client/three/crisp/crispon', () => ({ CRISP: true, CRISP_LAYER: 5, UNDRAWN_LAYER: 6, GRID: { ppu: 20, ox: 0, oy: 0 } }));
vi.mock('../src/client/three/camera3d', () => ({ PITCH: (36.87 * Math.PI) / 180 }));

const ELS: Element[] = ['fire', 'frost', 'storm'], HAND = V(0, -0.32, 0), SIZE = 1.1;
/** A Mage played a beat at a time, as crispheroes.ts plays him. */
class Play {
  readonly b: CrispMage;
  readonly h: Hero;
  readonly p = newPose();
  private was = newPose();
  private walk = new Walker();
  now = 50;
  constructor(readonly kit: MageKit, el: Element = 'fire') {
    (this.b = new CrispMage(kit)), (this.h = Object.assign(newHero('t', 0, 0), { weapon: kit, fx: 0, fy: -1 })), (this.h.augments.channel = el);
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
  /** `act` from its start for `t` seconds. */
  run(h: Partial<Hero>, t: number, v?: number): this { for (let k = 0; k <= Math.round(t * 60); k++) this.beat({ ...h, actT: k / 60 }, 1 / 60, !k, v); return this; }
  fist(s: 'R' | 'L') { return HAND.clone().applyMatrix4(this.b.g['fa' + s].matrix); }
  /** How far the hand is off the weapon's own line. */
  off(s: 'R' | 'L') { const w = this.b.g.sw, along = V(0, 1, 0).applyQuaternion(w.quaternion), d = this.fist(s).sub(w.position); return d.addScaledVector(along, -d.dot(along)).length(); }
}
const full = (k: MageKit) => (WEAPONS[k].draw ?? 1) - CHARGE.start;

describe('the crisp Mage', () => {
  it('has the wand, staff or blade in his right hand, and the staff in both when he fights', () => {
    for (const kit of MAGE_KITS) for (const el of ELS) {
      const e = new Play(kit, el);
      expect(e.off('R'), kit + ' at ease').toBeLessThan(0.03);
      for (const at of [0.3, 0.7, 1, 1.4]) {
        e.run({ act: 'charge' }, full(kit) * at);
        expect(e.off('R'), `${kit} ${el} held ${at}`).toBeLessThan(0.03);
        if (kit === 'staff' && el !== 'storm') expect(e.off('L'), `${el} left ${at}`).toBeLessThan(0.05);
      }
      e.run({ act: 'attack', heavy: false, combo: 0 }, 0.4);
      expect(e.off('R'), kit + ' cast').toBeLessThan(0.03);
      if (kit === 'staff') expect(e.off('L')).toBeLessThan(0.05);
    }
  });

  it('points where the spell goes at the moment it leaves, and marks the end of it for the effects', () => {
    for (const kit of ['wand', 'staff'] as const) for (const el of ELS) for (const heavy of [false, true]) {
      if (kit === 'staff' && (!heavy || el === 'frost')) continue; // (a sweep; a staff driven into the ground)
      const e = new Play(kit, el);
      if (heavy) e.run({ act: 'charge' }, full(kit) * 1.2);
      Object.assign(e.h, { act: 'attack', heavy, combo: 0 });
      e.run({ act: 'attack', heavy, combo: 0 }, currentSwing(e.h).windup);
      const say = `${kit} ${el} ${heavy ? 'held' : 'tap'}`, way = e.b.tip.clone().sub(e.fist('R')).normalize();
      expect(way.z, say).toBeGreaterThan(0.85);
      expect(e.b.tip.z, say).toBeGreaterThan(0.75);
      // (Off to his right, clear of his own hat from behind.)
      expect(e.b.tip.x, say).toBeLessThan(-0.2);
      const mark = new THREE.Object3D(), seen = V();
      new THREE.Group().add(mark), e.b.lead({ bladeTip: mark }), mark.getWorldPosition(seen);
      expect(seen.distanceTo(V(0, ENDS[kit].tip, 0).applyMatrix4(e.b.g.sw.matrix).applyMatrix4(e.b.root.matrix)), say).toBeLessThan(1e-4);
      expect(seen.z, say).toBeLessThan(e.h.y - 0.7);
    }
  });

  it('takes his time from the room: still winding up as the wind-up ends, back at the ready as the recovery does', () => {
    for (const el of ELS) {
      const e = new Play('wand', el);
      Object.assign(e.h, { act: 'attack', heavy: false, combo: 0 });
      const s = currentSwing(e.h);
      e.run({ act: 'attack', heavy: false, combo: 0 }, s.windup * 0.6);
      const back = e.b.tip.z;
      for (let t = s.windup * 0.6; t <= s.windup; t += 1 / 60) e.beat({ actT: t });
      e.beat({ actT: s.windup }), expect(e.b.tip.z - back, el).toBeGreaterThan(0.2);
      e.beat({ actT: s.windup + s.active + s.recover });
      expect(e.fist('R').distanceTo(V(...(READY_M.wand.hR as [number, number, number]))), el).toBeLessThan(0.16);
    }
  });

  it('keeps his feet and the foot of his staff on the ground, not in it', () => {
    for (const kit of MAGE_KITS) {
      const e = new Play(kit), down = (say: string) => { for (const f of [e.p.fL, e.p.fR]) expect(f[1], say).toBeLessThan(0.02), expect(f[1], say).toBeGreaterThanOrEqual(0); };
      down(kit + ' at ease');
      if (kit === 'staff') { const y = V(0, -STAFF_FOOT, 0).applyMatrix4(e.b.g.sw.matrix).y; expect(y).toBeGreaterThan(-0.02), expect(y).toBeLessThan(0.05); }
      for (let i = 0; i < 50; i++) e.beat({ moving: true });
      e.beat({ moving: false }), down(kit + ' stopped');
      for (const [relic, w] of [['grasp', GRASP], ['firering', FIRE_RING], ['tether', TETHER]] as const) e.run({ act: 'throw', relic }, w.windup + 0.03), expect(Math.min(e.p.fL[1], e.p.fR[1]), relic).toBeLessThan(0.02), expect(e.off('R'), relic).toBeLessThan(0.03), e.run({ act: 'idle' }, 0.3), down(`${kit} after ${relic}`);
    }
  });

  it('never shows his legs: the robe is closed, holds its length, and no strip of it slips round him, whatever he does', () => {
    for (const kit of MAGE_KITS) {
      const e = new Play(kit), robe = e.b.robe.all[0], { cols, rows, len } = robe.s, inv = new THREE.Matrix4(), q = V();
      const whole = (say: string, tilted = false) => {
        inv.copy(e.b.g.pel.matrix).invert();
        for (let i = 0; i < cols; i++) {
          let long = 0;
          for (let j = 1; j < rows; j++) {
            const p = robe.p[j * cols + i];
            long += p.distanceTo(robe.p[(j - 1) * cols + i]), q.copy(p).applyMatrix4(inv);
            const at = (Math.PI * 2 * (i % (cols - 1))) / (cols - 1), off = Math.atan2(Math.sin(Math.atan2(q.x, q.z) - at), Math.cos(Math.atan2(q.x, q.z) - at));
            if (!tilted) expect(Math.abs(off), `${say} strip ${i} row ${j}`).toBeLessThan(0.75);
          }
          expect(robe.p[(rows - 1) * cols].distanceTo(robe.p[rows * cols - 1]), say).toBeLessThan(1e-6);
          expect(long, `${say} strip ${i}`).toBeLessThan(len(i) * 1.45);
        }
      };
      for (let i = 0; i < 60; i++) e.beat({ moving: true });
      whole(kit + ' running');
      e.run({ act: 'roll', rollDx: 0, rollDy: -1, moving: true }, WEAPONS[kit].dodge.time, 31), e.run({ act: 'idle', moving: false }, 0.1), whole(kit + ' out of a blink');
      e.run({ act: 'attack', heavy: false, combo: 0, slide: true }, 0.4), whole(kit + ' sliding'), (e.h.slide = false);
      e.run({ act: 'down' }, 1.2), whole(kit + ' down', true), e.run({ act: 'idle' }, 0.9), whole(kit + ' up again');
    }
  });

  it('is drawn in to a line as he blinks, and is himself again after', () => {
    const e = new Play('wand'), T = WEAPONS.wand.dodge.time;
    e.run({ act: 'roll', rollDx: 0, rollDy: -1, moving: true }, T / 2, 31);
    expect(e.b.root.scale.x).toBeLessThan(SIZE * 0.4), expect(e.b.root.scale.y).toBeGreaterThan(SIZE);
    e.run({ act: 'idle', moving: false }, 0.05), expect(e.b.root.scale.x).toBeCloseTo(SIZE, 5);
  });

  it('loses his hat when he falls and has it on again when he is up', () => {
    const e = new Play('staff'), over = () => e.b.g.ht.position.distanceTo(e.b.g.hd.position);
    expect(over()).toBeLessThan(0.25);
    e.run({ act: 'down' }, 1.2), expect(over()).toBeGreaterThan(0.3), expect(e.b.g.ht.position.y).toBeLessThan(0.15), expect(e.b.g.hd.position.y).toBeLessThan(0.35);
    e.run({ act: 'idle' }, 0.8), expect(over()).toBeLessThan(0.25), expect(e.b.g.hd.position.y).toBeGreaterThan(1.3);
  });

  it('never writes on the keys', () => {
    const keys = [EASY_M, READY_M, FALLEN_M, FLICKS, WAND_HOLD, STAFF_HOLDS, SWEEP, BLADES, BLADE_HOLD, gestures('wand')], before = JSON.stringify(keys);
    for (const kit of MAGE_KITS) for (const el of ELS) {
      const e = new Play(kit, el);
      e.run({ act: 'charge', moving: true }, 1), e.run({ act: 'attack', heavy: true }, 0.4), e.run({ act: 'attack', heavy: false, combo: kit === 'spellblade' ? 1 : 0 }, 0.4), e.run({ act: 'hurt', actDur: 0.25 }, 0.25), e.run({ act: 'down' }, 1), e.run({ act: 'idle', moving: false }, 5);
    }
    expect(JSON.stringify(keys)).toBe(before);
  });

  it('wears his looks and a dye as paints in the same order, his light in his element, and stays light', () => {
    for (const look of [0, 1, 2]) expect(magePaints(look).length).toBe(MAGE_PAINTS.length);
    const red = magePaints(0, { dye: 1, edge: 0, cut: 0 });
    expect(red[0].t[2] >> 16).toBeGreaterThan(2.5 * ((red[0].t[2] >> 8) & 255));
    expect(red.slice(2)).toEqual(MAGE_PAINTS.slice(2));
    expect(magePaints(0, { dye: 1, edge: 0, cut: 0 })).toBe(red);
    const lights = ELS.map((el) => magePaints(0, undefined, el).filter((r, i) => r !== MAGE_PAINTS[i]));
    for (const l of lights) expect(l.length).toBe(2), expect(l.every((r) => r.glow)).toBe(true);
    expect(new Set(lights.map((l) => l[0].t[0])).size).toBe(3);
    for (const kit of MAGE_KITS) for (const look of [0, 1, 2]) expect(new CrispMage(kit, undefined, look).shape.geo.index!.count / 3).toBeLessThan(6000);
  });
});
