/**
 * The Haulier posed (haulier3d.ts builds it; the card is hauldraw.ts). The card's own pose (client/haulpose.ts haulPose:
 * read from the room's blow, boss.move, downUntil, stagUntil, roarUntil) is the single source for every move's tell,
 * strike and recovery, so the two views can never disagree: this turns its numbers into joints. A hand's place
 * (pixels from the feet) becomes an arm angle and an elbow bend; the pick's angle becomes the wrist; `lean` the torso's
 * pitch, `crouch` bent knees (both legs fold so the boots stay on the floor), `headBack` the head, `roar` the open jaw
 * and the dark mouth. Also here: the walk by distance walked, the leap (carried over to the landing circle and lifted),
 * the drag's chain whirled round it, phase 2 bare (plates off, red eyes, the shed plates lying where they came off),
 * the split breastplate and its gold crack, the downed (flat on its back, legs kicking; sitting up dazed; kneeling),
 * stunned (the stagger, with stars) and dead. foepose3d.ts still does the flash, the sinking and the hidden deaths.
 */
import type { Enemy } from '../../sim/types';
import { HAULIER } from '../../shared/haultune';
import { haulPose, type HPose } from '../haulpose';
import type { FoeFig } from './goblins3d';
import { poseFoe } from './foepose3d';
import { ARM, HAUL_SCALE, HIP, LINKS, type HaulParts } from './haulier3d';

const U = 1 / 34, REST = 0.08, HALF = Math.PI / 2;
const clamp = (k: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, k));
const ease = (k: number) => 1 - (1 - clamp(k)) ** 2;

export function poseHaulier(f: FoeFig, e: Enemy, t: number, now: number, walked: number): boolean {
  if (!poseFoe(f, e, t, now, walked)) return false;
  const b = e.boss;
  if (!b) return true;
  const u = f.root.userData as HaulParts, p = haulPose(e, t, now), bare = !!b.bare, mad = b.phase === 2 || bare, dead = e.act === 'dead';
  dress(u, e, b.phase, bare, mad, dead, p, now);
  // (Dead: poseFoe has laid it out as the blow killed it, death3d.ts; only the dark eyes and shut mouth here.)
  if (dead) return (u.mouth.visible = false), (f.stars.visible = false), true;
  // Back to standing: poseFoe laid out a goblin's arms and legs; the Haulier's own joints are all set here.
  f.mid.rotation.set(0, 0, 0), f.mid.position.set(0, HIP, 0), f.tor.rotation.set(REST, 0, 0), f.head.rotation.set(0, 0, 0);
  for (const g of [...f.legs, f.aR, f.aL, f.wpn, f.off, ...u.shins, ...u.elbows, u.jaw]) g.rotation.set(0, 0, 0);
  u.mouth.visible = p.roar && !dead, u.jaw.rotation.x = p.roar ? 0.55 + Math.sin(now * 40) * 0.05 : 0;
  f.stars.visible = p.stars, f.stars.rotation.y = now * 3;
  u.blob.position.set(0, 0.012, 0);
  placeShed(f, e, u, bare);
  if (p.lie === 'down') lieDown(f, u, p, dead, now);
  else if (p.lie === 'sit') sitUp(f, u, now);
  else stand(f, e, u, p, now, walked, t);
  return true;
}

/** Plate or bare, the breastplate whole or split (gold showing through), the eyes of its phase, the ember and the pick's glint. */
function dress(u: HaulParts, e: Enemy, phase: number, bare: boolean, mad: boolean, dead: boolean, p: HPose, now: number): void {
  void phase;
  u.plates.forEach((g) => (g.visible = !bare)), u.bare.forEach((g) => (g.visible = bare));
  u.whole.visible = !e.cracked, u.split.visible = !!e.cracked;
  u.crack.visible = Math.floor(now * 8) % 3 !== 0;
  u.eyes.visible = !mad && !dead && !(p.reel && Math.floor(now * 10) % 2 === 1);
  u.eyesMad.visible = mad && !dead;
  const fl = Math.floor(now * 11 + e.id) % 3;
  u.ember.scale.set(0.04 * (fl ? 1 : 1.6), 0.025 * (fl ? 1 : 1.8), 0.04 * (fl ? 1 : 1.6)), u.ember.position.y = 0.285 + (fl ? 0 : 0.012);
  u.glint.visible = !dead && p.glint > 0.03 && Math.sin(now * 24) > -0.55;
  u.glint.scale.setScalar(0.6 + p.glint * 1.4);
  u.glint.scale.y = 1;
}

/** The plates it shed, kept where it stood the first frame it was bare, drawn flat on the floor whatever way it turns. */
function placeShed(f: FoeFig, e: Enemy, u: HaulParts, bare: boolean): void {
  if (bare && !u.shedAt) u.shedAt = [e.x, e.y];
  u.shed.visible = bare && !!u.shedAt;
  if (!u.shed.visible || !u.shedAt) return;
  const yaw = f.root.rotation.y, dx = u.shedAt[0] - e.x, dz = u.shedAt[1] - e.y, c = Math.cos(yaw), s = Math.sin(yaw);
  u.shed.position.set((dx * c - dz * s) / HAUL_SCALE, -f.root.position.y / HAUL_SCALE, (dx * s + dz * c) / HAUL_SCALE);
  u.shed.rotation.y = -yaw;
}

/** On its back, head behind, the knees drawn up and kicking (dead: still); the pick lying along the floor. */
function lieDown(f: FoeFig, u: HaulParts, p: HPose, dead: boolean, now: number): void {
  const thump = !dead && p.fallT < 0.25 ? (1 - p.fallT / 0.25) * 0.06 : 0, kick = dead ? 0 : Math.sin(now * 11) * 0.18 * Math.min(1, p.fallT + 0.2);
  f.mid.rotation.x = -HALF, f.mid.position.set(0, 0.2 + thump, 0);
  f.legs[0].rotation.x = -1.25 + kick, f.legs[1].rotation.x = -1.05 - kick;
  u.shins[0].rotation.x = 0.35 - kick, u.shins[1].rotation.x = 0.5 + kick;
  f.aL.rotation.x = -1.35, f.aL.rotation.z = 0.2, u.elbows[1].rotation.x = -0.5;
  f.aR.rotation.z = 0.7, f.aR.rotation.x = 0.2, f.wpn.rotation.x = -HALF;
  f.head.rotation.x = 0.25;
  if (dead) f.aL.rotation.x = -0.4, u.elbows[1].rotation.x = -0.2;
}

/** Sat up on one arm, legs out along the floor, the head lolling. */
function sitUp(f: FoeFig, u: HaulParts, now: number): void {
  f.mid.position.y = 0.1;
  f.legs.forEach((l) => (l.rotation.x = -HALF + 0.1)), u.shins.forEach((s) => (s.rotation.x = 0.1));
  f.tor.rotation.x = -0.5;
  f.aL.rotation.set(0.5, 0, 0.25), u.elbows[1].rotation.x = -0.2;
  f.aR.rotation.x = -0.7, u.elbows[0].rotation.x = -0.9, f.wpn.rotation.x = -0.6;
  f.head.rotation.set(0.35, 0, Math.sin(now * 3) * 0.2);
}

/** A hand `v` pixels (right, down) from the shoulder: the arm's angle, and how far the elbow must bend to come that short. */
function reach(vx: number, vy: number): { a: number; bend: number } {
  let a = Math.atan2(-vx, vy);
  if (a > 1.2) a -= Math.PI * 2;
  return { a, bend: 2 * Math.acos(clamp(Math.hypot(vx, vy) / (ARM / U), 0.3, 1)) };
}

function stand(f: FoeFig, e: Enemy, u: HaulParts, p: HPose, now: number, walked: number, t: number): void {
  const g = (u.gait ??= { ph: 0, lastW: walked, lastT: now }), dw = walked - g.lastW, ok = now - g.lastT < 0.5 && Math.abs(dw) < 4;
  g.lastW = walked, g.lastT = now;
  if (ok) g.ph += Math.abs(dw) * 3.4;
  const knee = p.lie === 'knee', crouch = (knee ? 6 : p.crouch) * U, lean = p.lean + (knee ? 2 : 0);
  // The legs: knees bent to the crouch (the hips come down, the boots stay put), a heavy step on top when walking.
  const bend = Math.acos(clamp((HIP - crouch) / HIP)), s = Math.sin(g.ph), c = Math.cos(g.ph), walking = p.moving && !p.whirl;
  const sw = walking ? 0.5 : 0, lift = walking ? 0.9 : 0;
  f.legs[0].rotation.x = -bend - s * sw, f.legs[1].rotation.x = -bend + s * sw;
  u.shins[0].rotation.x = 2 * bend + Math.max(0, c) * lift, u.shins[1].rotation.x = 2 * bend + Math.max(0, -c) * lift;
  f.mid.position.y = HIP - crouch - p.oy * U + (walking ? Math.abs(c) * 0.012 : Math.sin(now * 2.4 + e.id) * 0.005);
  f.mid.position.x += p.ox * U, f.mid.rotation.z = p.sway * 0.04;
  if (p.whirl) f.legs[0].rotation.z = 0.2, f.legs[1].rotation.z = -0.2;
  // Torso pitch from the card's lean, the head tipped back on a roar or a stagger (and kept level otherwise).
  f.tor.rotation.x = REST + lean * 0.05;
  f.head.rotation.x = -p.headBack * 0.12 - lean * 0.03 + (p.reel ? Math.sin(now * 13) * 0.08 : 0);
  // The arms: the near hand to the card's hand, the pick's haft at the card's angle; the far arm joins it when both are up.
  const T = f.tor.rotation.x, near = reach(p.hand[0] - 8, p.hand[1] + 18), up = p.arms === 'up';
  f.aR.rotation.set(near.a + near.bend / 2 - T, 0, 0.12), u.elbows[0].rotation.x = -near.bend;
  f.wpn.rotation.x = p.pickA - (T + f.aR.rotation.x + u.elbows[0].rotation.x);
  if (up) {
    const far = reach(p.hand[0] - 8 - 3, p.hand[1] + 18 + 2);
    f.aL.rotation.set(far.a + far.bend / 2 - T, 0, -0.3), u.elbows[1].rotation.x = -far.bend;
  } else {
    const swing = walking ? -s * 0.35 : Math.sin(now * 1.2 + e.id) * 0.03;
    f.aL.rotation.set(-0.12 + swing - T * 0.5, 0, 0.12), u.elbows[1].rotation.x = -0.3;
    if (walking) f.aR.rotation.x += s * 0.08;
  }
  // The belt chain swings on the hip; in the drag it is the whirled one that shows.
  u.chain.visible = !p.whirl, u.chain.rotation.z = Math.sin(now * 2.4 + e.id) * 0.12 + (walking ? s * 0.25 : 0);
  whirl(u, p, now);
  leap(f, e, u);
  void t;
}

/** The drag's chain: a ring of links `r` of the way out to the drag's circle, the ball leading, a tail behind it. */
function whirl(u: HaulParts, p: HPose, now: number): void {
  u.whirl.visible = !!p.whirl;
  if (!p.whirl) return;
  const lead = now * p.whirl.sp, R = Math.max(0.35, (HAULIER.drag.radius ?? 2.6) / HAUL_SCALE * p.whirl.r);
  u.links.forEach((l, i) => {
    const a = lead - (i / LINKS) * Math.PI * 2 * 0.85;
    l.position.set(Math.cos(a) * R, -0.22 + (i === 0 ? 0.04 : 0), Math.sin(a) * R * 0.95);
    l.rotation.y = -(a + HALF);
  });
}

/** In the air on a leap (the last `air` s of its wind-up): carried toward the landing circle and lifted, its shadow left behind on the way. */
function leap(f: FoeFig, e: Enemy, u: HaulParts): void {
  const a = e.attack;
  if (!a || e.boss?.move !== 'leap') return;
  const from = a.windup - HAULIER.air;
  if (a.t < from || a.t >= a.windup) return;
  const k = (a.t - from) / HAULIER.air, m = ease(k), yaw = f.root.rotation.y, c = Math.cos(yaw), s = Math.sin(yaw);
  const dx = (a.cx - e.x) * m, dz = (a.cy - e.y) * m, lx = (dx * c - dz * s) / HAUL_SCALE, lz = (dx * s + dz * c) / HAUL_SCALE;
  f.mid.position.x += lx, f.mid.position.z += lz, u.blob.position.x = lx, u.blob.position.z = lz;
  f.root.position.y = Math.sin(Math.PI * k) * 1.5;
  f.legs.forEach((l, i) => (l.rotation.x = -0.9 + i * 0.3)), u.shins.forEach((sh) => (sh.rotation.x = 1.4));
}
