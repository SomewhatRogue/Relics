import { describe, expect, it } from 'vitest';
import { gobShape } from '../src/client/three/crisp/crispgob';
import { PROWL } from '../src/client/three/crisp/gobkeys';
import { recoil } from '../src/client/three/crisp/gobmoves';
import { knifePose } from '../src/client/three/crisp/gobways';
import { V, joint } from '../src/client/three/crisp/kit';
import { Walker, cycle, footAt, RUN, WALK } from '../src/client/three/crisp/gait';
import { GUARD } from '../src/client/three/crisp/knightkeys';
import { blowPose } from '../src/client/three/crisp/knightmoves';
import { level } from '../src/client/three/crisp/light';
import { Shown, copyP, mixInto, newPose } from '../src/client/three/crisp/pose';
import { SCRAPPER, WEAPONS } from '../src/shared/tuning';

// The crisp figures' sums (docs/design/crisp-figures.md): joints, poses mixed, blows on the room's clock, feet on the ground.
describe('crisp figures', () => {
  it('bends a joint the way asked and pulls in a hand out of reach', () => {
    const a = V(0, 1, 0), b = V(0, 0.5, 0), e = V();
    joint(a, b, 0.3, 0.3, V(0, 0, -1), e);
    expect(e.distanceTo(a)).toBeCloseTo(0.3, 5);
    expect(e.distanceTo(b)).toBeCloseTo(0.3, 5);
    expect(e.z).toBeLessThan(-0.1);
    joint(a, b.set(0, -5, 0), 0.3, 0.3, V(0, 0, -1), e);
    expect(b.distanceTo(a)).toBeCloseTo(0.597, 3);
  });

  it('mixes turns the short way round, and crosses from one source to another without a jump', () => {
    const a = copyP(newPose(), GUARD), b = copyP(newPose(), GUARD), o = newPose(), s = new Shown();
    (a.ch[0] = 3), (b.ch[0] = -3);
    expect(Math.abs(mixInto(o, a, b, 0.5).ch[0])).toBeCloseTo(Math.PI, 5);
    (a.pel[1] = 1), (b.pel[1] = 0.5);
    s.turn('one', 0), s.show(a, 0);
    s.turn('two', 1);
    expect(s.show(b, 1).pel[1]).toBeCloseTo(1);
    expect(s.show(b, 1.045).pel[1]).toBeCloseTo(0.75);
    expect(s.show(b, 1.09).pel[1]).toBeCloseTo(0.5);
  });

  it('lands every blow of the combo inside the room\'s active time, wound up until then', () => {
    WEAPONS.sword.combo.forEach((w, i) => {
      const p = newPose(), hand = (t: number) => [...blowPose(p, i, t, w, GUARD).hR], held = hand(w.windup * 0.6), wound = hand(w.windup - 1e-4), done = hand(w.windup + w.active), after = hand(w.windup + w.active + w.recover * 0.4);
      const far = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      expect(far(held, wound)).toBeLessThan(0.1);
      expect(far(wound, done)).toBeGreaterThan(0.8);
      expect(far(done, after)).toBeLessThan(0.1);
    });
  });

  it('keeps a planted foot where it is on the ground, at a walk and at a run', () => {
    for (const g of [WALK, RUN]) {
      const at = (p: number) => footAt(p, g)[0] + p * cycle(g);
      expect(at(g.stance * 0.9)).toBeCloseTo(at(0.01), 5);
    }
    const w = new Walker();
    for (let i = 0; i < 20; i++) w.move(0, -i * 0.05, 0, 1, 1 / 60, 3, true);
    expect(w.back).toBe(true);
    expect(w.phase).toBeLessThan(0);
  });

  it('never bleaches a figure past its paint nor loses it in the dark', () => {
    expect(level(0)).toBeCloseTo(0.42);
    expect(level(1.62)).toBeCloseTo(1, 1);
    expect(level(99)).toBeLessThanOrEqual(1.15);
  });

  it('holds a goblin\'s threat dead still and lands the knife inside the room\'s active time', () => {
    const p = newPose(), a = SCRAPPER.stab, tip = V(), hand = (t: number) => (knifePose(p, t, a, PROWL), p.hR[2] + tip.fromArray(p.wR).normalize().z * 0.58);
    const held = hand(a.windup * 0.31), end = hand(a.windup - 1e-4), hit = hand(a.windup + a.active * 0.7), done = hand(a.windup + a.active), after = hand(a.windup + a.active + a.recover);
    expect(end).toBe(held);
    expect(hit - end).toBeGreaterThan(1);
    expect(hit).toBeCloseTo(done, 5);
    expect(after).toBeLessThan(done - 0.3);
  });

  it('throws a goblin the way the blow went, held and then back', () => {
    const at = (bf: number, bs: number, u: number) => recoil(copyP(newPose(), PROWL), { at: 0, bf, bs, heavy: false, n: 1 }, u, 1);
    const back = at(-1, 0, 0), on = at(1, 0, 0), left = at(0, 1, 0), right = at(0, -1, 0);
    expect(back.pel[2]).toBeLessThan(PROWL.pel[2]);
    expect(on.pel[2]).toBeGreaterThan(PROWL.pel[2]);
    expect(back.ch[0]).toBeLessThan(0);
    expect(on.ch[0]).toBeGreaterThan(PROWL.ch[0]);
    expect(left.pel[0]).toBeGreaterThan(right.pel[0]);
    expect(left.ch[2]).toBeLessThan(right.ch[2]);
    expect(at(-1, 0, 0.07)).toEqual(back);
    expect(at(-1, 0, 0.5)).toEqual(PROWL);
  });

  it('keeps a goblin light enough for fourteen on a phone', () => {
    expect(gobShape().geo.index!.count / 3).toBeLessThan(4000);
  });
});
