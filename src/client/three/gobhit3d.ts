/**
 * A jointed goblin struck (docs/design/teeth.md 13; Kyle, 2026-12-08: the hit ones looked "squishy"). No squash, no
 * wobble, no easing in: on the frame the blow lands the figure SNAPS to a recoil along the blow (hitways.ts says which
 * way it went): the body thrown that way and twisted, the head whipped back past it, the chest opened, one arm flung
 * wide and the weapon arm dragged behind, a knee buckling, the hips dropped. It holds there dead still (a short beat on
 * a tap, twice that on a heavy blow: the figure's own hitstop; the room's clock is never touched), then comes straight
 * back in a tenth of a second. And the blow leaves a cut: up to three red gashes (chest, back, across the shoulders)
 * that stay on the figure a while. A burn's or a poison's tick is no blow: no recoil, no cut.
 */
import type * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import type { FoeFig } from './goblins3d';
import { G } from './mats';
import { slab } from './roundparts';
import { hitWay } from '../hitways';

/** (Just short of ordinary, so the screen pass's pinhole rule doesn't paint it over with the body round it: post.ts.) */
const CUT = G(0xb01c14, 0.9);
/** How long the recoil is held (s), light and heavy; how long the way back; how long a cut shows. */
export const HIT = { hold: 0.08, holdHeavy: 0.17, back: 0.1, cuts: 10 };

interface Hit { stamp: number; at: number; bf: number; bs: number; heavy: boolean; n: number }

/** The cuts, made hidden on the ribcage: `front` how far out its chest is, `k` its size. */
export function addWounds(tor: THREE.Object3D, front: number, k: number): THREE.Mesh[] {
  const gash: [number, number][] = [[-0.1 * k, 0.05 * k], [-0.07 * k, 0.085 * k], [0.1 * k, -0.05 * k], [0.07 * k, -0.085 * k]];
  const out = [
    slab(tor, gash, 0.02, CUT, 0, 0.21, front + 0.014),
    slab(tor, gash, 0.02, CUT, 0, 0.27, -front - 0.014),
    slab(tor, [[-0.12 * k, 0.02 * k], [0.12 * k, 0.03 * k], [0.12 * k, -0.02 * k], [-0.12 * k, -0.03 * k]], 0.02, CUT, 0, 0.36 + 0.06 * (k - 1), -0.02, Math.PI / 2),
  ];
  for (const m of out) (m.visible = false), (m.castShadow = false);
  return out;
}

/** The last blow this figure took, noted the frame the room stamps it (a tick only moves the stamp on). */
function hitOf(f: FoeFig, e: Enemy, t: number): Hit | null {
  const u = f.root.userData as { hit?: Hit }, last = u.hit;
  if (e.hitAt > (last?.stamp ?? -1e9) + 1e-4 && t >= e.hitAt && t - e.hitAt < 0.5) {
    const w = hitWay(e.x, e.y), kv = Math.hypot(e.kvx, e.kvy);
    if (w ? w.tick : kv < 0.5) u.hit = { ...(last ?? { at: -1e9, bf: 0, bs: 0, heavy: false, n: 0 }), stamp: e.hitAt };
    else {
      // (No event seen for it: the shove says which way.)
      const [dx, dy] = w ? [w.dx, w.dy] : [e.kvx / kv, e.kvy / kv], had = last && t - last.at < HIT.cuts ? last.n : 0;
      u.hit = { stamp: e.hitAt, at: e.hitAt, bf: dx * e.fx + dy * e.fy, bs: dx * e.fy - dy * e.fx, heavy: w ? w.heavy : kv > 5, n: Math.min(3, had + 1) };
    }
  }
  return u.hit ?? null;
}

/**
 * The recoil laid over whatever pose the room's act gave (`hunch`: the ribcage's resting bend), and the cuts shown.
 * True while the figure is held in the blow (the snap and its beat). `cutsOnly`: the pose is another's (thrown, pinned).
 */
export function recoil(f: FoeFig, e: Enemy, t: number, hunch: number, cutsOnly = false): boolean {
  const h = hitOf(f, e, t), cuts = h && t - h.at < HIT.cuts ? h.n : 0;
  f.wounds?.forEach((m, i) => (m.visible = i < cuts));
  if (!h || cutsOnly) return false;
  const u = t - h.at, hold = h.heavy ? HIT.holdHeavy : HIT.hold;
  if (u < 0 || u >= hold + HIT.back) return false;
  // (All the way there at once, held, then straight back: `k` is how much of the recoil is on.)
  // (A big one gives less: a jolt of the head and shoulders, not a body thrown about.)
  const k = u < hold ? 1 : 1 - (u - hold) / HIT.back, m = (h.heavy ? 1 : 0.7) * (f.big ? 0.55 : 1), back = -h.bf, s = e.id % 2 ? 1 : -1;
  const to = (o: THREE.Euler, x: number, y: number, z: number) => o.set(o.x + (x - o.x) * k, o.y + (y - o.y) * k, o.z + (z - o.z) * k);
  to(f.mid.rotation, 0.62 * m * h.bf, s * 0.4 * m, -0.5 * m * h.bs);
  f.mid.position.x += 0.12 * m * h.bs * k;
  f.mid.position.y -= 0.07 * m * k;
  f.mid.position.z += 0.12 * m * h.bf * k;
  to(f.tor.rotation, hunch - 0.6 * m * back, 0, f.tor.rotation.z);
  to(f.head.rotation, -1.0 * m * back, 0, -0.6 * m * h.bs + s * 0.25 * m);
  // The free arm flung out wide and up, the weapon arm dragged behind the body; a knee buckling, the other leg thrown back.
  to(f.aL.rotation, -0.3 - 0.6 * m * back, 0, 1.25 * m);
  to(f.aR.rotation, 1.0 * m * back, 0, -0.3 * m);
  to(f.legs[0].rotation, -0.85 * m * back, 0, 0.12 * m);
  if (f.legs[1]) to(f.legs[1].rotation, 0.6 * m * back, 0, -0.12 * m);
  return u < hold;
}
