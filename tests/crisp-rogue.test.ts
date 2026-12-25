import { describe, expect, it, vi } from 'vitest';
import { CrispRogue } from '../src/client/three/crisp/crisprogue';
import { Walker } from '../src/client/three/crisp/gait';
import { V } from '../src/client/three/crisp/kit';
import type { Now } from '../src/client/three/crisp/knightmoves';
import { copyP, newPose, type KP } from '../src/client/three/crisp/pose';
import { BY, PIPE, type RogueKit } from '../src/client/three/crisp/roguearms';
import { CLAWS_R, COILED, FLYING, RAKED } from '../src/client/three/crisp/rogueclaws';
import { DAGGERS_R, SWORD_R } from '../src/client/three/crisp/roguecuts';
import { AWAY_R, DASH, EASY_R, READY_R, SKID, mirror } from '../src/client/three/crisp/roguekeys';
import { ROGUE_PAINTS, roguePaints } from '../src/client/three/crisp/roguepaint';
import { AIM, BREATH } from '../src/client/three/crisp/rogueskills';
import { CLAWS } from '../src/shared/claws';
import { CHARGE, SHADOWSTEP, WEAPONS } from '../src/shared/tuning';
import { newHero } from '../src/sim/hero';
import type { Hero, HeroAct } from '../src/sim/types';

// (The switch reads the page's address and pulls in its art: only its numbers are wanted here.)
vi.mock('../src/client/three/crisp/crispon', () => ({ CRISP: true, CRISP_LAYER: 5, UNDRAWN_LAYER: 6, GRID: { ppu: 20, ox: 0, oy: 0 } }));
vi.mock('../src/client/three/camera3d', () => ({ PITCH: (36.87 * Math.PI) / 180 }));

const KITS: RogueKit[] = ['daggers', 'rapier', 'poisoner'], HANDS = V(0, -0.32, 0), DT = 1 / 60;
/** A Rogue played a beat at a time, as crispheroes.ts plays him. */
class Play {
  readonly b: CrispRogue;
  readonly h: Hero;
  readonly p = newPose();
  private was = newPose();
  private walk = new Walker();
  now = 50;
  stowed = false;
  constructor(readonly kit: RogueKit) { (this.b = new CrispRogue(kit)), (this.h = Object.assign(newHero('t', 0, 0), { weapon: kit })); this.beat({ act: 'idle', actT: 0 }); }
  get swing() { const w = WEAPONS[this.kit]; return this.h.heavy ? w.heavy : w.combo[this.h.combo]; }
  beat(h: Partial<Hero>): this {
    if (h.act && h.act !== this.h.act) copyP(this.was, this.p);
    Object.assign(this.h, h), (this.now += DT);
    if (this.h.moving) this.h.y -= 4 * DT;
    this.walk.move(this.h.x, this.h.y, Math.PI, 1.08, DT, 4.6, this.h.moving);
    const n: Now = { h: this.h, u: { stowed: this.stowed }, walk: this.walk, full: 4.6, now: this.now, peace: false, swing: () => this.swing, was: this.was }, key = this.b.moves.pose(this.p, n);
    expect(key, `${this.kit} ${this.h.act}`).not.toBe('');
    this.b.stand(this.h.x, 0, this.h.y, Math.PI, 1.08, 1), this.b.pose(this.p);
    return this;
  }
  /** An act run from its start for `t` seconds; `each` told how far in it is. */
  run(act: HeroAct, t: number, more: Partial<Hero> = {}, each?: (t: number) => void): this {
    for (let k = 0; k <= Math.round(t * 60); k++) this.beat({ act, actT: k / 60, ...more }), each?.(k / 60);
    return this;
  }
  fist(s: 'R' | 'L') { return HANDS.clone().applyMatrix4(this.b.g['fa' + s].matrix); }
}
const full = (k: RogueKit) => (WEAPONS[k].draw ?? CHARGE.full) - CHARGE.start;
const flat = (p: KP) => Object.values(p).flat();

describe('the crisp Rogue', () => {
  it('holds a blade in each fist, or the pipe, through every cut and every hold', () => {
    for (const k of KITS) {
      const e = new Play(k), tight = (t: number) => {
        const { g } = e.b, say = `${k} ${e.h.act} ${e.h.combo} at ${t.toFixed(2)}`;
        expect(g.hr.position.distanceTo(e.fist('R')), say).toBeLessThan(0.02);
        if (k !== 'poisoner') return void expect(g.hl.position.distanceTo(e.fist('L')), say).toBeLessThan(0.02);
        // (Somewhere along the pipe, never off to the side of it.)
        const at = e.fist('L').sub(g.pp.position), up = V(0, 1, 0).applyQuaternion(g.pp.quaternion), along = at.dot(up);
        expect(at.addScaledVector(up, -along).length(), say).toBeLessThan(0.05), expect(along, say).toBeGreaterThan(0.1), expect(along, say).toBeLessThan(PIPE.long);
      };
      WEAPONS[k].combo.forEach((s, combo) => e.run('attack', s.windup + s.active + s.recover, { heavy: false, combo }, tight));
      e.run('idle', 0.3, {}, tight), e.run('charge', full(k) + 0.2, {}, tight);
    }
  });

  it('has the pipe at his mouth by half the draw, and level enough to blow', () => {
    const e = new Play('poisoner').run('charge', full('poisoner') * 0.6), mouth = V(0, 0.066, 0.145).applyMatrix4(e.b.g.hd.matrix);
    expect(e.b.g.pp.position.distanceTo(mouth)).toBeLessThan(0.02);
    for (const p of [AIM, BREATH]) expect(p.sh[2]).toBeGreaterThan(0.9), expect(p.face[0]).toBe(1);
  });

  it('throws a dagger as the room looses it, and has the next in his hand before the end', () => {
    const e = new Play('daggers').run('charge', full('daggers') + 0.1), s = WEAPONS.daggers.heavy, seen: [number, boolean][] = [];
    e.run('attack', s.windup + s.active + s.recover, { heavy: true, combo: 0 }, (t) => seen.push([t, e.b.gear.right]));
    for (const [t, right] of seen) if (t < s.windup) expect(right).toBe(true); else if (t > s.windup + 0.03 && t < 0.25) expect(right).toBe(false);
    expect(seen[seen.length - 1][1]).toBe(true);
  });

  it('rakes with the hand the blow is, three marks for each, and leaves nothing in the air when it is over', () => {
    const e = new Play('rapier'), m = e.b.rakes.mesh, w = WEAPONS.rapier, drawn = () => (m.visible ? m.geometry.drawRange.count / (13 * 12) : 0);
    w.combo.forEach((s, combo) => {
      let most = 0;
      e.run('attack', s.windup + s.active + s.recover, { heavy: false, combo }, () => (e.b.arc(e.h, s), (most = Math.max(most, drawn()))));
      expect(most, `rake ${combo + 1}`).toBe(combo === 2 ? 6 : 3);
      expect(drawn()).toBe(0);
    });
    e.beat({ act: 'idle', actT: 0 }).b.arc(e.h, w.combo[0]), expect(drawn()).toBe(0);
  });

  it('pounces from flat on the ground, long through the air, and lands low with both hands down', () => {
    const e = new Play('rapier').run('charge', full('rapier') + 0.1), low = e.p.pel[1];
    expect(low).toBeLessThan(0.45);
    e.run('roll', CLAWS.pounce.air * 0.5, { pounce: { x0: 0, y0: 0, x1: 0, y1: -4, id: 1, flash: false } });
    expect(e.p.pr[0]).toBeGreaterThan(1), expect(Math.min(e.p.fL[1], e.p.fR[1])).toBeGreaterThan(0.3), expect(Math.min(e.fist('R').z, e.fist('L').z)).toBeGreaterThan(0.6);
    const s = WEAPONS.rapier.heavy;
    e.run('attack', s.windup + s.active, { heavy: true, combo: 0, pounce: undefined });
    expect(e.p.pel[1]).toBeLessThan(0.42), expect(Math.max(e.fist('R').y, e.fist('L').y)).toBeLessThan(0.5);
  });

  it('starts every blow from what he last showed: nothing jumps between a Shadow Step and the stab', () => {
    const e = new Play('daggers');
    e.run('attack', 0.2, { heavy: false, combo: 0 }).run('idle', 0.4).run('throw', SHADOWSTEP.windup + SHADOWSTEP.recover, { signing: true });
    const was = flat(e.p);
    e.beat({ act: 'attack', actT: 0, signing: false, heavy: false, combo: 0 });
    flat(e.p).forEach((v, i) => expect(Math.abs(v - was[i]), String(i)).toBeLessThan(0.05));
  });

  it('puts them by: the daggers crossed behind him, the claws in, the pipe on his back', () => {
    for (const k of KITS) {
      const e = new Play(k);
      e.stowed = true;
      for (let i = 0; i < 30; i++) e.beat({ act: 'idle', actT: i / 60 });
      const g = e.b.g;
      expect(g.br.scale.y, k).toBeLessThan(0.01);
      if (k === 'daggers') expect(g.hr.position.distanceTo(V(...BY.R[0]).applyMatrix4(g.pel.matrix))).toBeLessThan(0.01);
      if (k === 'poisoner') expect(g.pp.position.z).toBeLessThan(g.ch.position.z);
      e.stowed = false;
      for (let i = 0; i < 12; i++) e.beat({ act: 'attack', actT: i / 60, heavy: false, combo: 0 });
      expect(g.br.scale.y, k).toBe(1);
    }
  });

  it('stands low with his feet on the ground and his elbows out, and never writes on the keys', () => {
    const keys: KP[] = [AWAY_R, DASH, SKID, COILED, FLYING, RAKED.settle, ...KITS.flatMap((k) => [EASY_R[k], READY_R[k]]), ...[...DAGGERS_R, ...CLAWS_R, ...SWORD_R].flatMap((c) => [c.coil, c.settle])], before = JSON.stringify(keys);
    for (const k of KITS) {
      const e = new Play(k), down = (say: string) => { for (const f of [e.p.fL, e.p.fR]) expect(f[1], say).toBeLessThan(0.02), expect(f[1], say).toBeGreaterThanOrEqual(0); };
      down(k + ' at ease'), expect(e.p.pel[1]).toBeLessThan(0.8);
      e.run('attack', 0.2, { heavy: false, combo: 0 }).run('idle', 1), down(k + ' on guard'), expect(e.p.pel[1]).toBeLessThan(0.7);
      expect(e.fist('L').x - e.fist('R').x, k).toBeGreaterThan(0.9);
      for (let i = 0; i < 50; i++) e.beat({ moving: true });
      e.beat({ moving: false }), down(k + ' stopped'), e.run('charge', full(k)), down(k + ' held');
      e.run('down', 1), expect(e.p.pel[1]).toBeLessThan(0.2), e.run('idle', 0.8), down(k + ' raised');
      for (const relic of ['vanish', 'knives', 'smoke', 'hook'] as const) e.run('throw', 0.3, { relic }), e.run('idle', 0.2);
      e.run('roll', 0.22, { rollDx: 0, rollDy: -1 }), e.run('stun', 0.3), e.run('hurt', 0.25, { actDur: 0.25 }), e.run('cut', 1.4), e.run('idle', 0.2), down(k + ' after');
    }
    expect(JSON.stringify(keys)).toBe(before);
  });

  it('is himself again turned about twice', () => { for (const p of [READY_R.rapier, CLAWS_R[0].coil]) expect(flat(mirror(mirror(p))).map((v) => v + 0)).toEqual(flat(p).map((v) => v + 0)); });

  it('wears his looks and a dye as paints in the same order, and stays light', () => {
    for (const look of [0, 1, 2]) expect(roguePaints(look).length).toBe(ROGUE_PAINTS.length);
    const red = roguePaints(0, { dye: 1, edge: 0, cut: 0 });
    expect(red[0].t[2] >> 16).toBeGreaterThan(2.5 * ((red[0].t[2] >> 8) & 255));
    expect(red.slice(2)).toEqual(ROGUE_PAINTS.slice(2));
    expect(roguePaints(0, { dye: 1, edge: 0, cut: 0 })).toBe(red);
    for (const k of KITS) expect(new CrispRogue(k).shape.geo.index!.count / 3).toBeLessThan(6500);
  });
});
