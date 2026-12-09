/**
 * THE LISTENER posed (listener3d.ts builds it; the card is listendraw.ts). The card's own pose (client/listenpose.ts
 * listenPose: read from the room's blow, boss.lmove, downUntil, stagUntil, roarUntil) is the single source for every
 * move's tell, strike and recovery, so the two views can never disagree: this turns its numbers into joints. A
 * hand's place (pixels from the feet) becomes an arm angle and an elbow bend; `lean` the torso's pitch, `crouch`
 * bent knees (the hips come down, the boots stay put), `head` the head's offset, `ear` and `flick` the ears' swing,
 * `open` the jaw, `flare` the eyes' glow and hot sparks. Also here: the walk by distance walked, the rock carried
 * between the hands, the sweep (one long arm swung flat round the arc the room judges), the drop (sunk into the
 * floor with a hole opening round it; nothing shown once it is under), the burst back up, the charge (low, ears
 * flat), flat on its back or sat up dazed, stunned (with stars) and dead. foepose3d.ts still does the flash and the fade.
 */
import type { Enemy } from '../../sim/types';
import { LISTENER } from '../../shared/listentune';
import { listenPose, type LPose } from '../listenpose';
import type { FoeFig } from './goblins3d';
import { poseFoe } from './foepose3d';
import { ARM, HIP, LSCALE, U, type ListenParts } from './listener3d';
import { jolt } from './bossjolt3d';

const REST = 0.34, HALF = Math.PI / 2, HEAD_Y = 0.4, HEAD_Z = 0.1;
/** The card is drawn at 1.6 goblins; how much bigger it is now (the sink and the hole are measured in card pixels). */
const BIG = LISTENER.size / 1.6;
const clamp = (k: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, k));

export function poseListener(f: FoeFig, e: Enemy, t: number, now: number, walked: number): boolean {
  if (e.under || e.boss?.under) return false;
  if (!poseFoe(f, e, t, now, walked)) return false;
  if (!e.boss) return true;
  const u = f.root.userData as ListenParts, p = listenPose(e, t, now), dead = e.act === 'dead';
  if (p.sink >= 1 && !dead) return false;
  // (Dead: poseFoe has laid it out as the blow killed it, death3d.ts; the eyes out, no pit.)
  if (dead) return face(u, p, dead, now, e.id), (u.pit.visible = false), (u.rock.visible = false), (f.stars.visible = false), true;
  // Back to standing: poseFoe laid out a goblin's limbs; the Listener's own joints are all set here.
  f.mid.rotation.set(0, 0, 0), f.mid.position.set(0, HIP, 0), f.tor.rotation.set(REST, 0, 0), f.head.rotation.set(0, 0, 0);
  f.head.position.set(0, HEAD_Y, HEAD_Z);
  for (const g of [...f.legs, f.aR, f.aL, f.wpn, f.off, ...u.shins, ...u.elbows]) g.rotation.set(0, 0, 0);
  f.aR.rotation.order = f.aL.rotation.order = 'YXZ';
  face(u, p, dead, now, e.id);
  f.stars.visible = p.stars, f.stars.rotation.y = now * 3;
  // Sunk into the floor (a drop) with the hole round it.
  const drop = p.sink * 34 * BIG / 16;
  f.root.position.y = -drop;
  u.blob.position.y = drop / LSCALE + 0.012, u.blob.visible = p.sink < 0.5;
  u.pit.visible = p.pit > 0.02 && !dead, u.pit.scale.set(p.pit, 1, p.pit), u.pit.position.y = drop / LSCALE + 0.02;
  u.rock.visible = false;
  if (p.lie === 'down') lieDown(f, u, dead, now);
  else if (p.lie === 'sit') sitUp(f, u, now);
  else stand(f, e, u, p, now, walked);
  jolt(f, e, t);
  return true;
}

/** The ears (always turning, flicking at a sound, flat back in a charge), the jaw, the sockets' eyes. */
function face(u: ListenParts, p: LPose, dead: boolean, now: number, id: number): void {
  const flat = p.charge ? 0.9 : 0, jit = p.flick ? (Math.floor(now * 24) % 2 ? 0.25 : -0.2) : 0;
  u.ears.forEach((ear, i) => {
    ear.rotation.y = -p.ear * 0.26 + flat + (i ? -jit : jit);
    ear.rotation.z = 0.18 + (p.lie !== 'none' || flat ? 0.35 : 0) + Math.sin(now * 1.7 + id + i) * 0.04;
  });
  u.jaw.rotation.x = p.open ? 0.55 + (p.roar ? Math.sin(now * 40) * 0.05 : 0) : 0.12;
  u.mouth.visible = p.open && !dead;
  const pulse = 1 + 0.08 * Math.sin(now * 5 + id) + 0.22 * p.flare;
  u.eyes.visible = !dead, u.eyes.scale.setScalar(pulse);
  u.hot.visible = !dead && p.flare > 0.5;
}

/** Flat on its back (a column fell on it, or dead), knees up, one arm flung up and the other trailing, the head back. */
function lieDown(f: FoeFig, u: ListenParts, dead: boolean, now: number): void {
  const kick = dead ? 0 : Math.sin(now * 7) * 0.1;
  f.mid.rotation.x = -HALF, f.mid.position.set(0, 0.2, 0);
  f.legs[0].rotation.x = -1.25 + kick, f.legs[1].rotation.x = -1.05 - kick;
  u.shins[0].rotation.x = 0.4 - kick, u.shins[1].rotation.x = 0.55 + kick;
  f.aL.rotation.set(-2.6, 0, 0.3), u.elbows[1].rotation.x = -0.2;
  f.aR.rotation.set(0.5, 0, 0.9), u.elbows[0].rotation.x = -0.15;
  f.tor.rotation.x = 0.1, f.head.rotation.set(0.3, 0, dead ? 0.25 : Math.sin(now * 3) * 0.12);
  if (dead) f.aL.rotation.x = -1.2;
}

/** Sat up on one hand, legs out along the floor, the head hung and shaking. */
function sitUp(f: FoeFig, u: ListenParts, now: number): void {
  f.mid.position.y = 0.1;
  f.legs.forEach((l) => (l.rotation.x = -HALF + 0.1)), u.shins.forEach((s) => (s.rotation.x = 0.15));
  f.tor.rotation.x = -0.25;
  f.aR.rotation.set(0.7, 0, 0.1), u.elbows[0].rotation.x = -0.1;
  f.aL.rotation.set(-0.8, 0, -0.2), u.elbows[1].rotation.x = -0.9;
  f.head.rotation.set(0.5, 0, Math.sin(now * 4) * 0.25);
}

/** A hand `v` pixels (right, down) from the shoulder: the arm's angle, and how far the elbow must bend to come that short. */
function reach(vx: number, vy: number): { a: number; bend: number } {
  let a = Math.atan2(-vx, vy);
  if (a > 1.2) a -= Math.PI * 2;
  return { a, bend: 2 * Math.acos(clamp(Math.hypot(vx, vy) / (ARM / U), 0.3, 1)) };
}

function stand(f: FoeFig, e: Enemy, u: ListenParts, p: LPose, now: number, walked: number): void {
  const g = (u.gait ??= { ph: 0, lastW: walked, lastT: now }), dw = walked - g.lastW, ok = now - g.lastT < 0.5 && Math.abs(dw) < 4;
  g.lastW = walked, g.lastT = now;
  if (ok) g.ph += Math.abs(dw) * 3.2;
  const crouch = Math.min(p.crouch * U, HIP * 0.9), walking = p.moving, bend = Math.acos(clamp((HIP - crouch) / HIP)), s = Math.sin(g.ph), c = Math.cos(g.ph);
  // Legs: bowed, knees bent to the crouch, a heavy step on top when walking (the charge runs faster and wider).
  const sw = walking ? (p.charge ? 0.7 : 0.45) : 0, lift = walking ? 0.8 : 0;
  f.legs[0].rotation.x = -bend - s * sw, f.legs[1].rotation.x = -bend + s * sw;
  f.legs[0].rotation.z = -0.07, f.legs[1].rotation.z = 0.07;
  u.shins[0].rotation.x = 2 * bend + Math.max(0, c) * lift, u.shins[1].rotation.x = 2 * bend + Math.max(0, -c) * lift;
  f.mid.position.y = HIP - crouch - p.oy * U + (walking ? Math.abs(c) * 0.012 : Math.sin(now * 2.2 + e.id) * 0.006);
  f.mid.position.x += p.ox * U, f.mid.rotation.z = walking ? s * 0.04 : 0;
  // Torso pitch from the card's lean (a lean of 2 is its hunch at rest), the head's offset and cock.
  f.tor.rotation.x = REST + (p.lean - 2) * 0.05;
  f.head.position.set(0, HEAD_Y - p.head[1] * U, HEAD_Z + p.head[0] * U);
  f.head.rotation.x = -(p.lean - 2) * 0.03 + p.head[1] * 0.05 - (p.roar ? 0.45 : 0) + (p.charge ? 0.3 : 0);
  f.head.rotation.z = p.head[0] * 0.07 + Math.sin(now * 0.7 + e.id * 1.7) * 0.08;
  // The arms: each hand to the card's hand; the sweep swings the near one flat round the arc instead.
  const T = f.tor.rotation.x, near = reach(p.hand[0] - 6, p.hand[1] + 21), far = reach(p.far[0] + 2, p.far[1] + 21);
  f.aR.rotation.set(near.a + near.bend / 2 - T, 0, 0.1), u.elbows[0].rotation.x = -near.bend;
  f.aL.rotation.set(far.a + far.bend / 2 - T, 0, -0.1), u.elbows[1].rotation.x = -far.bend;
  if (walking) f.aR.rotation.x += s * 0.1, f.aL.rotation.x -= s * 0.1;
  else f.aR.rotation.x += Math.sin(now * 1.3 + e.id) * 0.03, f.aL.rotation.x += Math.sin(now * 1.1 + e.id * 2) * 0.03;
  if (p.sweep) {
    // The arc is measured from where it faces: out flat (a quarter turn up from hanging), turned by the arc's angle.
    const d = sweepAngle(e, p.sweep.a0, p.sweep.k);
    f.aR.rotation.set(-HALF - T, -d, 0), u.elbows[0].rotation.x = 0;
  }
  // The rock between its hands, as high as they are.
  if (p.lump) {
    const hy = -Math.min(p.hand[1], p.far[1]) + 4, drop = HIP - f.mid.position.y;
    u.rock.visible = true, u.rock.position.set(0, hy * U + drop, ((p.hand[0] + p.far[0]) / 2) * U), u.rock.rotation.y = Math.sin(now * 38) * 0.05;
  }
}

/** The sweep arm's turn from facing (the card's `a0 + arc * k`, the arc the room judges: shared/listentune.ts `sweep`). */
function sweepAngle(_e: Enemy, a0: number, k: number): number {
  const arc = ((LISTENER.sweep.arc ?? 220) * Math.PI) / 180;
  return a0 + arc * k;
}
