/**
 * A jointed goblin's blow as a threat you can read (docs/design/teeth.md 13; Kyle, 2026-12-08: "not dangerous
 * enough"). The wind-up eased in over its whole length and shivered at the end, so there was never a pose to read.
 * Now each blow SNAPS into its threat in the first third of the wind-up and holds it dead still for the rest (the still
 * beat), then goes through one clear arc and stops hard at the end of it:
 *  - the knife (a small goblin's stab, a leap, a bite): weight back on the rear foot, the knife high over the head
 *    with its point down at you, the free claws spread out in front, chin down; then down and through, the whole body
 *    thrown after it, ending low with the knife past the hip;
 *  - the spear (a lunger): coiled low on the back foot, the spear drawn back LEVEL with its point at you; then thrown
 *    out full length and low, still level (it used to tip its point at the ground, then at the sky);
 *  - the cleave and the swing (the butcher, a heavy): turned side on and wound back, the weapon high behind the
 *    shoulder, the off arm out across the body; then round and down across the front, the body turning through.
 * And the eyes: slits while the threat is held, flared wide in the last moment before the blow and through it; screwed
 * to slits again by a hit; guttering while it is staggered; out when it is dead. Only draws: the room's wind-up and
 * reach are what they were.
 */
import type { Enemy, EnemyAttack } from '../../sim/types';
import type { FoeFig } from './goblins3d';
import { SPEAR_TILT } from './gobgear3d';

const clamp = (k: number) => Math.min(1, Math.max(0, k));
/** In fast and stopped: most of the way in the first half. */
const snap = (k: number) => 1 - (1 - clamp(k)) ** 3;
/** The share of a wind-up spent getting into the threat; the rest it is held. */
const SET = 0.3;

/** How far through its phases a blow is: into the threat (0..1), through the strike (0..1), back out of it (1..0). */
function phases(a: EnemyAttack): [number, number, number] {
  const k = snap(a.t / (a.windup * SET)), h = clamp((a.t - a.windup) / Math.max(0.05, a.active)), r = clamp((a.t - a.windup - a.active) / Math.max(0.05, a.recover));
  // (Held at the end of the arc for the first third of the recovery, then straight back.)
  return [k, h, r < 0.35 ? 1 : 1 - (r - 0.35) / 0.65];
}

/** The knife. */
export function stab(f: FoeFig, a: EnemyAttack, hunch: number): void {
  const [k, h, out] = phases(a);
  if (a.t < a.windup) {
    f.mid.rotation.x = -0.34 * k;
    f.mid.position.z = -0.14 * k;
    f.mid.position.y -= 0.05 * k;
    f.tor.rotation.x = hunch - 0.3 * k;
    f.head.rotation.x = 0.35 * k;
    f.aR.rotation.set(-2.75 * k, 0, -0.3 * k);
    f.aL.rotation.set(-1.25 * k, 0, 0.55 * k);
    f.legs[0].rotation.x = -0.55 * k;
    f.legs[1].rotation.x = 0.45 * k;
    return;
  }
  const s = h * out;
  f.mid.rotation.x = (-0.34 + 0.7 * h) * out;
  f.mid.position.z = (-0.14 + 0.44 * h) * out;
  f.mid.position.y -= 0.05 * s;
  f.tor.rotation.x = hunch + (-0.3 + 0.5 * h) * out;
  f.head.rotation.x = -0.4 * s;
  f.aR.rotation.set((-2.75 + 3.3 * h) * out, 0, -0.3 * out);
  f.aL.rotation.set((-1.25 + 1.9 * h) * out, 0, 0.55 * out);
  f.legs[0].rotation.x = (-0.55 + 1.1 * h) * out;
  f.legs[1].rotation.x = (0.45 - 1.0 * h) * out;
}

/** The spear: `level` the shoulder's turn that lays the shaft flat, whatever the body's lean. */
export function lunge(f: FoeFig, a: EnemyAttack, hunch: number): void {
  const [k, h, out] = phases(a), my = f.mid.userData.y as number, level = (lean: number) => Math.PI / 2 - SPEAR_TILT - lean;
  if (a.t < a.windup) {
    f.mid.rotation.set(-0.22 * k, -0.4 * k, 0);
    f.mid.position.set(0, my - 0.1 * k, -0.26 * k);
    f.tor.rotation.x = hunch + 0.1 * k;
    f.aR.rotation.set(-0.4 + (level(-0.22 + hunch + 0.1) + 0.4) * k, 0, 0);
    f.aL.rotation.set(-0.3 - 0.9 * k, 0, 0.3 * k);
    f.head.rotation.set(0.15 * k, 0.4 * k, 0);
    f.legs[0].rotation.x = -0.6 * k;
    f.legs[1].rotation.x = 0.5 * k;
    return;
  }
  // (Out at once, in the first of the strike, and held there at full stretch.)
  const q = snap(h / 0.4) * out;
  f.mid.rotation.set(0.35 * q, 0, 0);
  f.mid.position.set(0, my - 0.07 * q, 0.5 * q);
  f.tor.rotation.x = hunch + 0.15 * q;
  f.aR.rotation.set(-0.4 + (level(0.35 + hunch + 0.15) + 0.4) * q, 0, 0);
  f.aL.rotation.set(-0.3 + 0.9 * q, 0, 0.4 * q);
  f.legs[0].rotation.x = -0.85 * q;
  f.legs[1].rotation.x = 0.8 * q;
}

/** The cleave and the swing. */
export function cleave(f: FoeFig, a: EnemyAttack, hunch: number): void {
  const [k, h, out] = phases(a);
  if (a.t < a.windup) {
    f.mid.rotation.set(-0.25 * k, 0.85 * k, 0);
    f.mid.position.z = -0.12 * k;
    f.tor.rotation.set(hunch - 0.35 * k, 0, 0.22 * k);
    f.head.rotation.set(0.2 * k, -0.6 * k, 0);
    f.aR.rotation.set(-2.7 * k, 0, -0.55 * k);
    f.aL.rotation.set(-1.0 * k, 0, -0.7 * k);
    f.legs[0].rotation.x = -0.4 * k;
    f.legs[1].rotation.x = 0.4 * k;
    return;
  }
  // (Round and across, the body turning through; it stays on its feet over the blow, not thrown down after it.)
  f.mid.rotation.set((-0.25 + 0.4 * h) * out, (0.85 - 1.75 * h) * out, 0);
  f.mid.position.z = (-0.12 + 0.34 * h) * out;
  f.mid.position.y -= 0.05 * h * out;
  f.tor.rotation.set(hunch + (-0.35 + 0.45 * h) * out, 0, (0.22 - 0.5 * h) * out);
  f.head.rotation.set(0, (-0.6 + 0.9 * h) * out, 0);
  f.aR.rotation.set((-2.7 + 2.5 * h) * out, 0, (-0.55 + 1.0 * h) * out);
  f.aL.rotation.set((-1.0 + 1.4 * h) * out, 0, (-0.7 + 1.3 * h) * out);
  f.legs[0].rotation.x = (-0.4 + 0.9 * h) * out;
  f.legs[1].rotation.x = (0.4 - 0.8 * h) * out;
}

/** The eyes' size by what it is doing (each a lump: its scale is its radii). */
export function eyes(f: FoeFig, e: Enemy, t: number, now: number): void {
  if (!f.gobEyes?.length) return;
  const a = e.act === 'attack' ? e.attack : null;
  let w = 1, h = 1, on = true;
  if (a && a.t < a.windup - 0.16) (w = 1.25), (h = 0.42);
  else if (a && a.t < a.windup + a.active) (w = 1.6), (h = 1.8);
  else if (e.act === 'stunned') (on = Math.floor(now * 9 + e.id) % 3 !== 0), (h = 0.6);
  else if (t - e.hitAt < 0.16) (w = 1.35), (h = 0.5);
  for (const m of f.gobEyes) (m.visible = on), m.scale.set(0.05 * w, 0.03 * h, 0.03);
}

/** Out: a dead one's. */
export function eyesOut(f: FoeFig): void {
  for (const m of f.gobEyes ?? []) m.visible = false;
}
