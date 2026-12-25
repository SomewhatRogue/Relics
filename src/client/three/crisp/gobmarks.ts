/**
 * What shows a pack's leader for what it is (shared/elites.ts: every pack has one), on any sort's crisp body: iron plates while
 * they hold, blood to the chin, a horn at the hip, embers in its hide; oil and burning are its own skin painted another way.
 */
import type { Affix } from '../../../shared/elites';
import { butcherLook } from '../../butcherparts';
import type { Enemy } from '../../../sim/types';
import type { Bones } from './gobarms';
import { blob, cut, loft, thorn, type Ring } from './kit';
import { BONE, CHARRED, CLOAK, CUT, EMBER, GOLD, HAIR, HIDE, IRON, OILED, PIT, RUST, SKIN, SKIND, type Ramp } from './paint';

/** The marks to draw on `e`, as a key: its plates are gone once cracked, and a quick one shows only by its pace. (An ironhide's own plate gone: `bare`. The blower's horn is his gear, no mark. One with a name of its own: `named`.) */
export const marksOf = (e: Enemy): string => {
  const own = e.variant === 'ironhide' && e.cracked ? 'bare' : '', of = e.elite?.length ? e.elite.filter((a) => a !== 'quick' && !(a === 'plated' && (e.cracked || e.variant === 'ironhide')) && !(a === 'horn' && e.role === 'blower')).sort().join('+') : '';
  // (A named butcher keeps the weapon and the trophy its name has always given it: ../../butcherparts.ts.)
  const l = e.kind === 'butcher' && e.name ? butcherLook(e.name) : null;
  return [own, of, e.name || e.champ ? 'named' : '', l ? l.arms + '+' + l.trophy : ''].filter(Boolean).join('+');
};
const has = (marks: string, a: Affix) => marks.includes(a);
/** Wears a helm, so no hair. */
export const helmed = (marks: string) => has(marks, 'plated');

export function mark(g: Bones, marks: string): void {
  if (!marks) return;
  if (has(marks, 'plated')) {
    // Two plates of old iron strapped over the ribs and the hump, a lap on each shoulder, a dented pot with a bar down the nose.
    const front: Ring[] = [[0.33, 0.13, 0.1, 0, 0.004], [0.24, 0.162, 0.138, 0, -0.002], [0.13, 0.13, 0.128, 0, 0.0], [0.06, 0.1, 0.1]];
    loft(g.ch, IRON, front, { from: -0.95, to: 0.95, open: true, seg: 6 }), loft(g.ch, RUST, front, { from: Math.PI - 0.9, to: Math.PI + 0.9, open: true, seg: 6 });
    for (const U of [g.uaR, g.uaL]) blob(U, IRON, [0.074, 0.062, 0.078], [0, 0.012, 0], [0, 0, 0], (v) => { if (v.y < -0.3) v.y = -0.3; }, false, 7, 5);
    blob(g.hd, IRON, [0.172, 0.13, 0.196], [0, 0.105, 0.004], [0, 0, 0], (v) => { if (v.y < 0.05) v.y = 0.05; if (v.x > 0.4 && v.y > 0.4) v.x -= 0.18; }, false, 10, 7);
    loft(g.hd, RUST, [[0.125, 0.178, 0.202, 0, 0.004], [0.1, 0.18, 0.204, 0, 0.004]], { seg: 12, open: true });
    cut(g.hd, IRON, [[-0.016, 0.03], [0.016, 0.03], [0.012, -0.11], [-0.012, -0.11]], 0.02, [0, 0.1, 0.212], [0.05, 0, 0]);
  }
  if (marks.includes('named')) {
    // Red across the eyes and down the jaw, a ring of finger bones, somebody's skull at the belt, a hank of hair stood up through a brass ring.
    for (const s of [1, -1]) cut(g.hd, CLOAK, [[0.012, 0.03], [0.07, 0.06], [0.135, 0.04], [0.12, 0.012], [0.06, 0.03], [0.012, 0.008]].map(([x, y]) => [x * s, y]), 0.02, [0, 0.066, 0.207], [0.24, s * 0.42, 0]), cut(g.jw, CLOAK, [[-0.012, 0.03], [0.012, 0.03], [0.006, -0.05]], 0.02, [s * 0.05, -0.045, 0.165]);
    for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.325; thorn(g.ch, BONE, 0.016, 0.075, [Math.sin(a) * 0.125, 0.315 - Math.cos(a) * 0.03, Math.cos(a) * 0.118], [Math.PI - 0.15, 0, 0]); }
    blob(g.pel, BONE, [0.06, 0.055, 0.065], [0.13, -0.03, 0.075], [0, 0.4, 0], undefined, false, 8, 5), blob(g.pel, BONE, [0.036, 0.026, 0.03], [0.142, -0.075, 0.1], [0, 0.4, 0], undefined, false, 6, 4);
    for (const s of [1, -1]) blob(g.pel, PIT, [0.015, 0.016, 0.012], [0.146 + s * 0.022, -0.028, 0.132 - s * 0.01], [0, 0.4, 0], undefined, false, 5, 4);
    loft(g.hd, GOLD, [[0, 0.04, 0.04], [0.05, 0.036, 0.036]], { at: [0, 0.17, -0.05], rot: [-0.35, 0, 0], seg: 7, open: true });
    for (const [x, l, a] of [[0, 0.34, -0.5], [0.02, 0.28, -0.8], [-0.02, 0.3, -0.3]]) thorn(g.hd, HAIR, 0.04, l, [x, 0.19, -0.055], [a, 0, x * 8], -0.12, 5);
  }
  if (has(marks, 'gorging')) {
    blob(g.jw, CUT, [0.092, 0.05, 0.075], [0, -0.052, 0.12], [0, 0, 0], undefined, false, 7, 5);
    cut(g.ch, CUT, [[-0.07, 0.12], [0.07, 0.12], [0.05, 0.02], [0.035, -0.09], [0.012, 0.0], [-0.012, -0.05], [-0.035, 0.03]], 0.02, [0, 0.2, 0.118], [0.05, 0, 0]);
  }
  if (has(marks, 'horn')) {
    // A bull's horn at its left hip, near as long as its leg, bound in hide.
    const o = { at: [0.15, 0.05, 0.05] as [number, number, number], rot: [0.35, 0, 0.62] as [number, number, number], seg: 7 };
    loft(g.pel, BONE, [[-0.34, 0.075, 0.075, 0, 0.09], [-0.3, 0.06, 0.06, 0, 0.07], [-0.16, 0.044, 0.044, 0, 0.015], [0.0, 0.03, 0.03], [0.12, 0.018, 0.018, 0, 0.02], [0.2, 0.01, 0.01, 0, 0.06]], o);
    for (const y of [-0.2, 0.03]) loft(g.pel, HIDE, [[y, 0.054, 0.054, 0, y < -0.1 ? 0.03 : 0.002], [y - 0.035, 0.058, 0.058, 0, y < -0.1 ? 0.04 : 0]], { ...o, open: true });
  }
  if (has(marks, 'ember')) {
    // Splits in the burnt hide, still alight; coals along its spine.
    const split: [number, number][] = [[-0.05, 0.03], [-0.01, 0.012], [0.05, 0.04], [0.012, -0.012], [0.03, -0.05], [-0.008, -0.016]];
    for (const [x, y, z, r] of [[0.06, 0.25, 0.115, 0], [-0.075, 0.18, 0.115, 2], [0.03, 0.12, 0.112, 4]]) cut(g.ch, EMBER, split, 0.024, [x, y, z], [0, 0, r]);
    for (const [y, z] of [[0.35, -0.085], [0.27, -0.13], [0.19, -0.135]]) thorn(g.ch, EMBER, 0.03, 0.09, [0, y, z], [-1.6, 0, 0]);
    for (const A of [g.uaR, g.uaL, g.thR, g.thL]) cut(A, EMBER, split, 0.02, [0, -0.1, 0.05], [0, 0, 1]);
  }
}

const dyes = new Map<string, readonly Ramp[]>();
/** The goblin's paints as this leader wears them: soaked in lamp oil, or burnt black. */
export function dyed(paints: readonly Ramp[], marks: string, sort = ''): readonly Ramp[] {
  const to = has(marks, 'ember') || sort === 'stoker' ? CHARRED : has(marks, 'oiled') ? OILED : null, k = to === CHARRED ? 'c' : 'o';
  if (!to) return paints;
  let d = dyes.get(k);
  if (!d) dyes.set(k, (d = paints.map((r) => (r === SKIN ? to[0] : r === SKIND ? to[1] : r))));
  return d;
}
