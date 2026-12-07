/**
 * The wolf (keeper's pack, sim/wolves.ts) as a jointed figure, on the hounds' rig (hound3dr1.ts buildHound) with a
 * wolf's proportions: longer in the leg and the snout, a deep narrow chest, a ruff, a thick low brush of a tail.
 * Grey, a darker saddle down the back, a pale belly and cheeks, and eyes that glow amber (the card's were gold).
 * Posed by the hounds' own gaits (a trot circling, a gallop when it runs in), and for its one blow, the dart
 * (`pounce`, 0.55 s wind-up, 0.18 s dart): it sinks into a crouch through the wind-up, then stretches out, front
 * legs reaching and back legs driving, in the dart. On the box goblins' pivots (FoeFig), so foepose3d.ts still does
 * the dead, the stunned and the flash. Drawing only.
 */
import type * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import type { Pal } from '../houndcoats';
import { K as M } from './pixmat';
import { G } from './mats';
import { buildHound, type Build } from './hound3dr1';
import { poseFoe } from './foepose3d';
import { pivot } from './rig';
import { lump } from './roundparts';
import type { FoeFig } from './goblins3d';

/** A wolf's build: long legs, narrow deep chest, a long snout, rose ears, a thick low tail. */
const WOLF: Build = { leg: 1.18, body: 1.02, chest: 0.95, waist: 0.7, muzzle: 1.3, narrow: 0.9, size: 1.08, ear: 'rose', tail: { len: 0.4, thick: 1.4, rest: 0.7, hook: -0.25, bush: false }, rough: true, ruff: false, arch: false, points: false };
// (The hounds' drawing darkens each colour a step for the pixel shading, so these are paler than they end up.)
const PAL: Pal = { B: '#9a9aa2', D: '#6c6c76', L: '#c4c4c8', P: '#b0b0b6', R: '#80808a', S: '#6c6c76', N: '#141016', E: '#ffb020', W: '#d8d8dc', w: '#d8d8dc' };
const SADDLE = M(0x3a3a42), BELLY = M(0x9c9ca0), EYE = G(0xffb020);

/** What the wolf adds to the hound body before it is fused: the dark saddle, the pale belly, the glowing eyes. */
function dress(p: { fore: THREE.Group; hind: THREE.Group; head: THREE.Group }): void {
  lump(p.fore, [0.085, 0.05, 0.15], SADDLE, 0, 0.08, 0.03);
  lump(p.hind, [0.08, 0.05, 0.13], SADDLE, 0, 0.065, -0.06);
  lump(p.fore, [0.07, 0.04, 0.14], BELLY, 0, -0.1, 0.05);
  lump(p.hind, [0.065, 0.04, 0.11], BELLY, 0, -0.08, -0.06);
  // Pale cheeks, and the eyes out on the face where the glow reads from the front.
  for (const s of [1, -1]) {
    lump(p.head, [0.02, 0.03, 0.05], BELLY, s * 0.045, -0.025, 0.08);
    lump(p.head, [0.024, 0.016, 0.02], EYE, s * 0.052, 0.035, 0.085).castShadow = false;
  }
}

export function makeWolf(_e: Enemy): FoeFig {
  const h = buildHound('wolfhound', WOLF, PAL, undefined, false, false, dress);
  // The hound's rig has no weapon pivots; the figure type wants them (empty here).
  return { ...h, tor: h.root.userData.fore as THREE.Group, wpn: pivot(h.body, 0, 0, 0), off: pivot(h.body, 0, 0, 0), big: false };
}

interface Parts { fore: THREE.Group; hind: THREE.Group; tail: THREE.Group; ears: THREE.Group[]; knees: THREE.Group[]; gait?: { ph: number; lastW: number; lastT: number; speed: number } }
const clamp = (k: number) => Math.min(1, Math.max(0, k));
const ease = (k: number) => 1 - (1 - clamp(k)) ** 2;

export function poseWolf(f: FoeFig, e: Enemy, t: number, now: number, walked: number): boolean {
  if (!poseFoe(f, e, t, now, walked)) return false;
  // (Dead: death3d.ts has it, through poseFoe.)
  if (e.act === 'dead') return true;
  const u = f.root.userData as Parts, g = (u.gait ??= { ph: 0, lastW: walked, lastT: now, speed: 0 });
  // The speed it is going, smoothed (as the hound's gait reads it), and the phase by distance walked so feet keep to the floor.
  const dw = walked - g.lastW, dt = now - g.lastT, ok = dt > 0 && dt < 0.5 && Math.abs(dw) < 4;
  g.lastW = walked, g.lastT = now;
  g.speed += ((ok ? Math.abs(dw) / dt : 0) - g.speed) * 0.25;
  // The rig's own resting pose first (poseFoe set the goblin's arms, which on a wolf are the tail and the haunch).
  u.fore.rotation.set(0, 0, 0), u.hind.rotation.set(0, 0, 0), f.aR.rotation.set(0, 0, 0), f.aL.rotation.set(0, 0, 0);
  for (const k of u.knees) k.rotation.set(0, 0, 0);
  for (const r of u.ears) r.rotation.set(0, 0, 0);
  u.tail.rotation.set(WOLF.tail.rest, 0, Math.sin(now * 2 + e.id) * 0.1);
  if (e.act === 'stunned' || e.act === 'pinned' || (e.air ?? 0) > 0 || Math.hypot(e.kvx, e.kvy) > 6) {
    if (e.act === 'stunned') limp(f, u);
    return true;
  }
  const a = e.attack, scattered = (e.scatterUntil ?? -9) > t;
  if (a && e.act === 'attack') dart(f, u, a.t, a.windup, a.active, now);
  else if (e.moving) run(f, u, g, e, walked, dw, ok, scattered, now);
  else idle(f, u, now, e.id);
  if (scattered && !(a && e.act === 'attack')) (u.tail.rotation.x = 1.5), u.ears.forEach((r) => (r.rotation.x = 1.1));
  return true;
}

/** Stunned or dead: the legs slack, the head down. */
function limp(f: FoeFig, u: Parts): void {
  f.legs.forEach((l, i) => (l.rotation.x = i < 2 ? -0.5 : 0.4));
  f.head.rotation.x = 0.5;
  u.tail.rotation.x = 1.0;
}

/** A trot circling (diagonal pairs); a gallop running in or scattering (front pair, then back pair, the spine flexing). */
function run(f: FoeFig, u: Parts, g: NonNullable<Parts['gait']>, e: Enemy, walked: number, dw: number, ok: boolean, fled: boolean, now: number): void {
  const [fl, fr, bl, br] = f.legs, [kfl, kfr, kbl, kbr] = u.knees, gallop = fled || e.act === 'chase' && g.speed > 3.2 || g.speed > 4.6;
  if (ok) g.ph += (Math.abs(dw) * (gallop ? 1.4 : 2.1)) % 100;
  const p = g.ph, s = Math.sin(p), c = Math.cos(p);
  if (gallop) {
    const amp = 0.95 / WOLF.leg, fs = Math.sin(p), bs = Math.sin(p - 1.9), flex = Math.sin(p - 0.9);
    fl.rotation.x = fr.rotation.x = fs * amp;
    bl.rotation.x = br.rotation.x = bs * amp;
    kfl.rotation.x = kfr.rotation.x = Math.max(0, -Math.cos(p)) * 1.2;
    kbl.rotation.x = kbr.rotation.x = Math.max(0, -Math.cos(p - 1.9)) * 1.0 + 0.2;
    u.fore.rotation.x = -flex * 0.12, u.hind.rotation.x = flex * 0.16;
    f.mid.position.y = f.mid.userData.y + 0.05 + Math.max(0, Math.cos(p - 0.9)) * 0.08;
    f.mid.rotation.x = -0.05 - flex * 0.05;
    f.head.rotation.x = 0.1 + flex * 0.08;
    u.tail.rotation.x = Math.max(u.tail.rotation.x, 0.4);
    u.ears.forEach((r) => (r.rotation.x = 0.7));
    return;
  }
  fl.rotation.x = br.rotation.x = s * 0.6;
  fr.rotation.x = bl.rotation.x = -s * 0.6;
  kfl.rotation.x = kbr.rotation.x = Math.max(0, -c) * 0.9;
  kfr.rotation.x = kbl.rotation.x = Math.max(0, c) * 0.9;
  f.mid.position.y = f.mid.userData.y + Math.abs(c) * 0.025;
  // Low and stalking, the head carried below the back, watching.
  f.head.rotation.x = 0.12 + Math.abs(c) * 0.04;
  u.tail.rotation.z = Math.sin(now * 5) * 0.1;
}

/** Stood: the head turning, the breath in the flanks, an ear flicking. */
function idle(f: FoeFig, u: Parts, now: number, id: number): void {
  f.head.rotation.y = Math.sin(now * 0.9 + id) * 0.3;
  f.head.rotation.x = 0.1 + Math.sin(now * 0.5 + id) * 0.05;
  f.mid.position.y = f.mid.userData.y + Math.sin(now * 3 + id) * 0.008;
  u.ears[0].rotation.x = Math.max(0, Math.sin(now * 1.3 + id) - 0.8) * 1.5;
}

/**
 * The dart: through the wind-up it sinks into a crouch (elbows down, haunches folded, head low, a quiver in it); in the
 * active part it flings out long, front legs reaching, back legs driving, the nose up at the throat; then lands braced.
 */
function dart(f: FoeFig, u: Parts, at: number, windup: number, active: number, now: number): void {
  const [fl, fr, bl, br] = f.legs, [kfl, kfr, kbl, kbr] = u.knees, lg = WOLF.leg;
  if (at < windup) {
    const k = ease(at / windup);
    fl.rotation.x = fr.rotation.x = -1.1 * k, kfl.rotation.x = kfr.rotation.x = 1.2 * k;
    bl.rotation.x = br.rotation.x = -0.8 * k, kbl.rotation.x = kbr.rotation.x = 1.7 * k;
    f.mid.rotation.x = 0.18 * k, f.mid.position.y -= 0.17 * lg * k;
    f.head.rotation.x = 0.3 * k;
    u.tail.rotation.x = 0.2 * k, u.ears.forEach((r) => (r.rotation.x = 0.8 * k));
    if (k > 0.6) f.mid.position.x += Math.sin(now * 50) * 0.012;
    return;
  }
  const h = clamp((at - windup) / Math.max(0.05, active));
  if (h < 1) {
    fl.rotation.x = fr.rotation.x = -1.15, kfl.rotation.x = kfr.rotation.x = 0.1;
    bl.rotation.x = br.rotation.x = 0.85, kbl.rotation.x = kbr.rotation.x = 0.1;
    f.mid.rotation.x = -0.15, f.mid.position.z = 0.15, f.mid.position.y += Math.sin(h * Math.PI) * 0.12;
    u.fore.rotation.x = -0.12, u.hind.rotation.x = 0.1;
    f.head.rotation.x = -0.25, u.tail.rotation.x = -0.1;
    u.ears.forEach((r) => (r.rotation.x = 1.0));
    return;
  }
  // Landed: front legs braced, the head snapping, the weight settling back.
  fl.rotation.x = fr.rotation.x = -0.5, bl.rotation.x = br.rotation.x = 0.3;
  f.mid.rotation.x = 0.1, f.mid.position.y -= 0.04;
  f.head.rotation.x = Math.sin(now * 25) * 0.25;
}

