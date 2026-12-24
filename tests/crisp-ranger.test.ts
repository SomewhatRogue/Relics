import { describe, expect, it, vi } from 'vitest';
import { drawn, limbAt, newLimb } from '../src/client/three/crisp/bowflex';
import { SHOTS } from '../src/client/three/crisp/shotkeys';
import { BOWS, type BowKind } from '../src/client/three/crisp/bowshape';
import { CrispRanger } from '../src/client/three/crisp/crispranger';
import { Walker } from '../src/client/three/crisp/gait';
import { V } from '../src/client/three/crisp/kit';
import type { Now } from '../src/client/three/crisp/knightmoves';
import { copyP, newPose, type KP } from '../src/client/three/crisp/pose';
import { AWAY, EASY } from '../src/client/three/crisp/rangerkeys';
import { RANGER_PAINTS, rangerPaints } from '../src/client/three/crisp/rangerpaint';
import { CHARGE, WEAPONS } from '../src/shared/tuning';
import { newHero } from '../src/sim/hero';
import type { Hero } from '../src/sim/types';

// (The switch reads the page's address and pulls in its art: only its numbers are wanted here.)
vi.mock('../src/client/three/crisp/crispon', () => ({ CRISP: true, CRISP_LAYER: 5, UNDRAWN_LAYER: 6, GRID: { ppu: 20, ox: 0, oy: 0 } }));
vi.mock('../src/client/three/camera3d', () => ({ PITCH: (36.87 * Math.PI) / 180 }));

const KINDS: BowKind[] = ['longbow', 'shortbow', 'crossbow'], HANDS = V(0, -0.315, 0);
/** A Ranger played a beat at a time, as crispheroes.ts plays her. */
class Play {
  readonly b: CrispRanger;
  readonly h: Hero;
  readonly p = newPose();
  private was = newPose();
  private walk = new Walker();
  now = 50;
  constructor(readonly kind: BowKind) { (this.b = new CrispRanger(kind)), (this.h = Object.assign(newHero('t', 0, 0), { weapon: kind, xbowEmpty: false })); this.beat({ act: 'idle', actT: 0 }); }
  beat(h: Partial<Hero>, dt = 1 / 60, first = false): this {
    if (first) copyP(this.was, this.p);
    Object.assign(this.h, h), (this.now += dt);
    if (this.h.moving) this.h.y -= 4 * dt;
    this.walk.move(this.h.x, this.h.y, Math.PI, 1.1, dt, 4.4, this.h.moving);
    const n: Now = { h: this.h, u: {}, walk: this.walk, full: 4.4, now: this.now, peace: false, swing: () => WEAPONS[this.kind].heavy, was: this.was }, key = this.b.moves.pose(this.p, n);
    expect(key, `${this.kind} ${this.h.act}`).not.toBe('');
    this.b.pose(this.p);
    return this;
  }
  /** Held for `t` seconds from the start of the hold. */
  hold(t: number, moving = false): this { for (let k = 0; k <= Math.round(t * 60); k++) this.beat({ act: 'charge', actT: k / 60, moving }, 1 / 60, !k); return this; }
  fist(s: 'R' | 'L') { return HANDS.clone().applyMatrix4(this.b.g['fa' + s].matrix); }
  string() { const a = this.b.line.line.geometry.getAttribute('position'); return [0, 1, 2].map((i) => V(a.getX(i), a.getY(i), a.getZ(i))); }
}
const full = (k: BowKind) => (WEAPONS[k].draw ?? 1) - CHARGE.start;

describe('the crisp Ranger', () => {
  it('bends a bow by its string, which never stretches', () => {
    for (const k of KINDS) {
      const l = BOWS[k], o = newLimb(), half = limbAt(o, l, 0).tipY, rest = -o.tipZ;
      let back = rest;
      for (const d of [0.25, 0.4, 0.55, 0.7]) {
        if (k === 'crossbow' && d > 0.4) continue;
        drawn(o, l, d);
        expect(Math.hypot(o.tipY, d + o.tipZ), `${k} ${d}`).toBeCloseTo(half, 2);
        expect(-o.tipZ).toBeGreaterThan(back);
        back = -o.tipZ;
      }
    }
  });

  it('draws the string in her right hand, the bow in her left and the arrow between, half way by half the draw', () => {
    for (const k of ['longbow', 'shortbow'] as const) for (const moving of [false, true]) {
      const far: number[] = [];
      for (const at of [0.5, 0.75, 1, 1.4]) {
        const e = new Play(k).hold(full(k) * at, moving), [top, nock, bottom] = e.string(), say = `${k} at ${at}${moving ? ' walking' : ''}`;
        expect(nock.distanceTo(e.fist('R')), say).toBeLessThan(0.03);
        expect(e.b.g.bw.position.distanceTo(e.fist('L')), say).toBeLessThan(0.03);
        expect(e.b.gear.arrow, say).toBe('string');
        // The arrow lies from the string over the bow hand, and its head is past the bow.
        const head = V(0, 0, BOWS[k].arrow).applyMatrix4(e.b.g.ar.matrix), over = V(0, BOWS[k].over, 0).applyMatrix4(e.b.g.bw.matrix), d = head.clone().sub(nock).normalize();
        expect(e.b.g.ar.position.distanceTo(nock), say).toBeLessThan(1e-4);
        expect(over.clone().sub(nock).cross(d).length(), say).toBeLessThan(0.01);
        expect(over.distanceTo(nock), say).toBeLessThan(BOWS[k].arrow);
        expect(top.distanceTo(nock) - bottom.distanceTo(nock), say).toBeLessThan(0.12);
        far.push(over.distanceTo(nock));
      }
      expect(far[0]).toBeLessThan(far[2] * 0.72);
      expect(far[2]).toBeGreaterThan(k === 'longbow' ? 0.66 : 0.5);
    }
  });

  it('has let the string go by the time the room looses, her hand flying back', () => {
    for (const k of KINDS) {
      const e = new Play(k).hold(full(k) * 1.2), was = e.fist('R').z, s = WEAPONS[k].heavy;
      e.beat({ act: 'attack', heavy: true, actT: 0, ...(k === 'crossbow' ? { xbowEmpty: true } : {}) }, 1 / 60, true);
      expect(k === 'crossbow' ? e.b.gear.bolt : e.b.gear.string, k).toBe(true);
      e.beat({ actT: s.windup });
      expect(e.b.gear.string || e.b.gear.bolt, k).toBe(false);
      for (let t = s.windup; t < 0.12; t += 1 / 60) e.beat({ actT: t });
      if (k !== 'crossbow') expect(e.fist('R').z, k).toBeLessThan(was - 0.12);
      else expect(V(0, 0, 1).applyQuaternion(e.b.g.bw.quaternion).y).toBeGreaterThan(0.3);
    }
  });

  it('winds the crossbow with both hands on the handles, stood in its stirrup, or one as she walks', () => {
    for (const moving of [false, true]) {
      const e = new Play('crossbow');
      let wound = -1;
      for (let i = 0; i < 55; i++) {
        e.beat({ act: 'idle', actT: i / 60, moving, xbowEmpty: true, xbowWind: i / 60 });
        // (The first moment, the bow is on its way down to the ground.)
        if (i < 8) continue;
        const c = e.b.g.cr, at = (s: number) => V(s * 0.1, -s * 0.085, 0).applyMatrix4(c.matrix);
        expect(at(-1).distanceTo(e.fist('R')), `right ${i} ${moving}`).toBeLessThan(0.05);
        if (!moving) expect(at(1).distanceTo(e.fist('L')), `left ${i}`).toBeLessThan(0.05);
        const back = e.b.g.bw.position.clone().sub(e.string()[1]).dot(V(0, 0, 1).applyQuaternion(e.b.g.bw.quaternion));
        expect(back).toBeGreaterThanOrEqual(wound - 1e-3), (wound = back);
      }
    }
  });

  it('stands and shoots with her feet on the ground, and never writes on the keys', () => {
    const keys: KP[] = [AWAY, ...KINDS.flatMap((k) => [EASY[k], SHOTS[k].set, SHOTS[k].full])], before = JSON.stringify(keys);
    for (const k of KINDS) {
      const e = new Play(k);
      const down = (say: string) => { for (const f of [e.p.fL, e.p.fR]) expect(f[1], say).toBeLessThan(0.02), expect(f[1], say).toBeGreaterThanOrEqual(0); };
      down(k + ' at ease');
      for (let i = 0; i < 50; i++) e.beat({ moving: true });
      e.beat({ moving: false }), down(k + ' stopped'), e.hold(full(k) * 1.1), down(k + ' drawn');
      for (let i = 0; i < 60; i++) e.beat({ act: 'down', actT: i / 60 });
      expect(e.p.pel[1]).toBeLessThan(0.2);
      for (let i = 0; i < 50; i++) e.beat({ act: 'idle', actT: i / 60 });
      down(k + ' raised'), expect(e.p.pel[1]).toBeGreaterThan(0.85);
    }
    expect(JSON.stringify(keys)).toBe(before);
  });

  it('wears her looks and a dye as paints in the same order, and stays light', () => {
    for (const look of [0, 1, 2]) expect(rangerPaints(look).length).toBe(RANGER_PAINTS.length);
    const red = rangerPaints(0, { dye: 1, edge: 0, cut: 0 });
    expect(red[0].t[2] >> 16).toBeGreaterThan(2.5 * ((red[0].t[2] >> 8) & 255));
    expect(red.slice(2)).toEqual(RANGER_PAINTS.slice(2));
    expect(rangerPaints(0, { dye: 1, edge: 0, cut: 0 })).toBe(red);
    for (const k of KINDS) expect(new CrispRanger(k).shape.geo.index!.count / 3).toBeLessThan(8000);
  });
});
