import { describe, expect, it, vi } from 'vitest';
import { CrispKnight } from '../src/client/three/crisp/crispknightbody';
import { Walker } from '../src/client/three/crisp/gait';
import { V } from '../src/client/three/crisp/kit';
import type { KnightKit } from '../src/client/three/crisp/knightarms';
import { KNIGHT_KITS } from '../src/client/three/crisp/knightkits';
import { blowPose, ownPose, running } from '../src/client/three/crisp/knightmoves';
import { copyP, newPose, type KP } from '../src/client/three/crisp/pose';
import { WEAPONS } from '../src/shared/weapons';
import type { Hero } from '../src/sim/types';

// (The switch reads the page's address and pulls in its art: only its numbers are wanted here.)
vi.mock('../src/client/three/crisp/crispon', () => ({ CRISP: true, CRISP_LAYER: 5, UNDRAWN_LAYER: 6, GRID: { ppu: 20, ox: 0, oy: 0 } }));
vi.mock('../src/client/three/camera3d', () => ({ PITCH: (36.87 * Math.PI) / 180 }));

// The crisp Warrior's other two kits (docs/design/crisp-figures.md, slice 4): blows on the room's clock, hands where they should be.
const KITS = ['greatsword', 'spear'] as const;
const blows = (kit: KnightKit) => [...WEAPONS[kit].combo.map((s, i) => [i, s] as const), [-1, WEAPONS[kit].heavy] as const];
const from = (kit: KnightKit, i: number): KP => (i < 0 ? KNIGHT_KITS[kit].hold! : i ? KNIGHT_KITS[kit].blows[i - 1].settle : KNIGHT_KITS[kit].guard);

/** How far the middle of the left fist is from the weapon's line, and how far behind the right fist along it. */
function leftHand(b: CrispKnight, p: KP): { off: number; behind: number } {
  b.pose(p);
  const fist = V(0, -0.32, 0).applyMatrix4(b.g.faL.matrix), back = V(0, 1, 0).applyQuaternion(b.g.sw.quaternion), d = fist.sub(b.g.sw.position), behind = d.dot(back);
  return { off: Math.sqrt(Math.max(0, d.lengthSq() - behind * behind)), behind };
}

describe('the crisp Warrior\'s greatsword and spear', () => {
  it('strikes inside the room\'s active time: wound up until it, all but done by the end of it', () => {
    for (const kit of KITS) {
      const b = new CrispKnight(kit), base = V();
      for (const [i, s] of blows(kit)) {
        const p = newPose(), was = from(kit, i), tip = (t: number) => { const v = V(); b.blade(blowPose(p, i, t, s, was, kit), base, v); return v; };
        const wound = tip(s.windup - 1e-4), from0 = tip(s.windup), done = tip(s.windup + s.active), late = tip(s.windup + s.active * 0.85), after = tip(s.windup + s.active + 0.01);
        const say = `${kit} ${i}`;
        expect(wound.distanceTo(from0), say).toBeLessThan(0.02);
        expect(from0.distanceTo(done), say).toBeGreaterThan(0.8);
        expect(late.distanceTo(done), say).toBeLessThan(from0.distanceTo(done) * 0.25);
        expect(done.distanceTo(after), say).toBeLessThan(0.25);
        // It reaches well out in front of him somewhere in the strike, and not before it.
        const out = Math.max(...Array.from({ length: 21 }, (_, k) => tip(s.windup + (s.active * k) / 20).z));
        expect(out, say).toBeGreaterThan(1.8);
        expect(out - wound.z, say).toBeGreaterThan(0.8);
      }
    }
  });

  it('thrusts the spear straight: the point leads the whole way and comes back after', () => {
    const b = new CrispKnight('spear'), base = V(), p = newPose();
    WEAPONS.spear.combo.forEach((s, i) => {
      const tip = (t: number) => { const v = V(); b.blade(blowPose(p, i, t, s, from('spear', i), 'spear'), base, v); return v.clone(); };
      let z = tip(s.windup).z;
      for (let k = 1; k <= 10; k++) { const n = tip(s.windup + (s.active * k) / 10).z; expect(n).toBeGreaterThanOrEqual(z - 0.01); z = n; }
      expect(z - tip(s.windup + s.active + s.recover * 0.4).z).toBeGreaterThan(0.4);
    });
  });

  it('keeps the left hand on the greatsword\'s grip through everything of his own', () => {
    const b = new CrispKnight('greatsword'), p = newPose(), k = KNIGHT_KITS.greatsword, bad: string[] = [];
    const check = (say: string, q: KP) => { const { off, behind } = leftHand(b, q); if (off > 0.02 || behind < 0.12 || behind > 0.33) bad.push(`${say}: off ${off.toFixed(3)}, behind ${behind.toFixed(3)}`); };
    check('guard', k.guard), check('ease', k.ease), check('hold', k.hold!);
    for (const [i, s] of blows('greatsword')) for (let n = 0; n <= 40; n++) { const t = ((s.windup + s.active + s.recover) * n) / 40; check(`blow ${i} at ${t.toFixed(2)}`, blowPose(p, i, t, s, copyP(newPose(), from('greatsword', i)), 'greatsword')); }
    for (const pace of [1.2, 3]) {
      const w = new Walker();
      for (let i = 0; i < 90; i++) w.move(0, (i * pace) / 60, 0, 1, 1 / 60, 3, true), check(`pace ${pace} at ${i}`, running(p, w, 3, k.ease, false, k.run));
    }
    expect(bad).toEqual([]);
  });

  it('leaves the spear\'s hop back to today\'s figure, and rolls with the greatsword', () => {
    const at = (weapon: KnightKit) => ownPose(newPose(), { h: { act: 'roll', actT: 0.1, weapon } as Hero, u: {}, walk: new Walker(), full: 3, now: 1, peace: false, swing: () => WEAPONS[weapon].combo[0], was: newPose() });
    expect(at('spear')).toBe('');
    expect(at('greatsword')).toBe('roll');
  });
});
