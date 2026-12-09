/**
 * THE LEECHMAN posed (leechman3d.ts builds it; the card is client/leechdraw.ts). The card's own pose (client/leechpose.ts
 * leechPose, read from the room's blow, boss.cmove, stagUntil, roarUntil, downUntil and the screen's stamps in leechstate.ts)
 * is the single source for every move's tell, strike and recovery, so the two views never disagree: this turns its numbers
 * into joints. A hand's place (pixels from the feet) becomes an arm angle and an elbow bend; `lean` the torso's pitch,
 * `crouch` bent knees, `head` the head, `open` the jaw. Moves: THE LINE (whirled overhead, cast, hauled in), the leeches
 * (plucked from its chest, flung), the peat (down for a slab, over its head, heaved), the wade-in blow and the punish (an arc
 * round the shoulder), the roar of phase 2 (more leeches show), stunned (stars), floundering off a log, climbing out, flat on
 * its back dazed, crawling in the drained mud, dead (prone, the leeches shrinking off). What it throws is leechfx3d.ts.
 */
import type { Enemy } from '../../sim/types';
import { leechPose, type LeechPose } from '../leechpose';
import { LEECH, wetAt } from '../leechstate';
import type { FoeFig } from './goblins3d';
import { poseFoe } from './foepose3d';
import { poseFx } from './leechfx3d';
import { jolt } from './bossjolt3d';
import { HALF } from './leechgear3d';
import { ARM, HIP, U, type LeechParts } from './leechman3d';

const REST = 0.15;
/** How far it goes down into the pool when fully under, in tiles (its height and a little). */
const SINK = 2.6;
const clamp = (k: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, k));
type P2 = [number, number];

export function poseLeechman(f: FoeFig, e: Enemy, t: number, now: number, walked: number): boolean {
  if (!poseFoe(f, e, t, now, walked)) return false;
  const b = e.boss;
  if (!b) return true;
  const u = f.root.userData as LeechParts, p = leechPose(e, t, now), dead = e.act === 'dead', m = LEECH.map, lv = m ? wetAt(m, e.x, e.y) : 0;
  // (Dead: poseFoe has laid it out as the blow killed it, death3d.ts; the eyes out, the leeches shrinking off.)
  // (Going under, coming up, or sinking dead: the whole figure lowered into the pool, sim/leechteeth.ts.)
  f.root.position.y -= p.sink * SINK;
  if (dead) return dress(u, e, p, b.phase === 2, dead, now, lv), (f.stars.visible = false), u.clusters.forEach((c) => c.scale.setScalar(clamp(1 - e.actT / Math.max(0.1, e.actDur), 0.15))), true;
  // Back to standing: poseFoe laid out a goblin's limbs; the Leechman's own joints are all set here.
  f.mid.rotation.set(0, 0, 0), f.mid.position.set(0, HIP, 0), f.tor.rotation.set(REST, 0, 0), f.head.rotation.set(0, 0, 0);
  for (const g of [...f.legs, f.aR, f.aL, f.wpn, f.off, ...u.shins, ...u.elbows, u.jaw]) g.rotation.set(0, 0, 0);
  dress(u, e, p, b.phase === 2, dead, now, lv);
  f.stars.visible = p.stars && !dead, f.stars.rotation.y = now * 3;
  u.blob.position.set(0, 0.012, 0);
  if (p.mode === 'crawl') crawl(f, u, now, e.id);
  else if (p.mode === 'down') lieBack(f, u, now);
  else if (p.mode === 'dead') prone(f, u);
  else stand(f, e, u, p, now, walked, lv);
  if (dead) u.clusters.forEach((c) => c.scale.setScalar(clamp(1 - e.actT / Math.max(0.1, e.actDur), 0.15)));
  poseFx(f, e, u, p, now);
  if (!dead) jolt(f, e, t);
  return true;
}

/** The eyes (lit, flared white at the heart when it flares, gone when it is dead), the jaw and mouth, the leeches pulsing (those under water hidden), the phase-2 back leeches, the coil. */
function dress(u: LeechParts, e: Enemy, p: LeechPose, mad: boolean, dead: boolean, now: number, lv: number): void {
  const dim = p.mode === 'down' && Math.floor(now * 3) % 2 === 1;
  u.eyes.visible = !dead && !dim, u.eyes.scale.setScalar(mad ? 1.25 : 1 + 0.15 * Math.sin(now * 5 + e.id) + p.flare * 0.2);
  u.eyesHot.visible = !dead && p.flare > 0.5;
  u.mouth.visible = p.open && !dead, u.jaw.rotation.x = p.open ? 0.55 + (p.roar ? Math.sin(now * 40) * 0.05 : 0) : 0.04;
  u.more.visible = mad && !dead;
  u.coil.visible = !p.cast && !p.whirl && !(p.haul > 0) && p.mode === 'stand';
  const wy = lv === 2 ? 23 * U : lv === 1 ? 7 * U : -1;
  u.clusters.forEach((c, i) => {
    const s = 1 + 0.12 * Math.sin(now * 2.4 + i * 2.1 + e.id);
    c.scale.set(1, 1, s), c.visible = !(wy > 0 && (c.userData.h as number) < wy);
  });
}

/** A hand `(vx, vy)` pixels (forward, down) from its shoulder: the arm's angle, and how far the elbow must bend to come that short. */
function reach(vx: number, vy: number): { a: number; bend: number } {
  let a = Math.atan2(-vx, vy);
  if (a > 1.2) a -= Math.PI * 2;
  return { a, bend: 2 * Math.acos(clamp(Math.hypot(vx, vy) / (ARM / U), 0.3, 1)) };
}

/** Where its hands are, in card pixels from its feet: from the pose, or round the arc of a swing about the shoulder (as the card does). */
function hands(e: Enemy, p: LeechPose, sh: P2, now: number): { near: P2; far: P2 } {
  let near: P2 = p.hand, far: P2 = p.far;
  if (p.mode === 'flounder') {
    const fl = Math.sin(now * 17 + e.id);
    near = [12 + fl * 3, -44 + fl * 6], far = [-11 + fl * 3, -44 - fl * 6];
  } else if (p.mode === 'haulout') near = [16 + Math.sin(now * 9) * 3, -10], far = [12 - Math.sin(now * 9) * 3, -12];
  else if (p.swing !== null) {
    const punish = e.boss?.cmove === 'punish', a0 = punish ? -1.75 : -2.5, a1 = punish ? 0.5 : 0.35, an = a0 + (a1 - a0) * p.swing, R0 = punish ? 20 : 23;
    near = [sh[0] + Math.cos(an) * R0, sh[1] + Math.sin(an) * R0 * 0.9];
    if (punish) far = [near[0] - 4, near[1] + 2];
  }
  return { near, far };
}

function stand(f: FoeFig, e: Enemy, u: LeechParts, p: LeechPose, now: number, walked: number, lv: number): void {
  const g = (u.gait ??= { ph: 0, lastW: walked, lastT: now }), dw = walked - g.lastW, ok = now - g.lastT < 0.5 && Math.abs(dw) < 4;
  g.lastW = walked, g.lastT = now;
  if (ok) g.ph += Math.abs(dw) * 3;
  const out = p.mode === 'haulout', flail = p.mode === 'flounder';
  const crouch = (out ? 7 : p.crouch) * U, lean = out ? 9 : p.lean, walking = p.moving && !flail;
  // The legs: knees bent to the crouch (the hips come down, the boots stay put), a heavy wading step on top when walking.
  const bend = Math.acos(clamp((HIP - crouch) / HIP)), s = Math.sin(g.ph), c = Math.cos(g.ph), sw = walking ? 0.45 : 0, lift = walking ? 0.8 : 0;
  f.legs[0].rotation.x = -bend - s * sw, f.legs[1].rotation.x = -bend + s * sw;
  u.shins[0].rotation.x = 2 * bend + Math.max(0, c) * lift, u.shins[1].rotation.x = 2 * bend + Math.max(0, -c) * lift;
  f.mid.position.y = HIP - crouch - p.oy * U + (walking ? Math.abs(c) * 0.012 : Math.sin(now * 2 + e.id) * 0.004);
  f.mid.position.z += p.ox * U, f.mid.rotation.z = Math.sin(now * 1.3 + e.id) * 0.03;
  if (flail) f.mid.position.y += Math.sin(now * 17 + e.id) * 0.03, f.legs[0].rotation.x += Math.sin(now * 13) * 0.5, f.legs[1].rotation.x -= Math.sin(now * 13) * 0.5;
  // Torso pitch from the card's lean (a hunch at rest), the head low and forward, tipped back on a roar, lolling on a flounder.
  f.tor.rotation.x = REST + lean * 0.05;
  f.head.rotation.x = -0.12 + p.head[0] * 0.05 + p.head[1] * 0.035 - lean * 0.03 - (p.roar ? 0.25 : 0) - (flail ? 0.4 : 0);
  f.head.rotation.z = flail ? Math.sin(now * 17 + e.id) * 0.2 : 0;
  // A swing winds the shoulders round: back over the wind-up, across through the blow.
  const punish = e.boss?.cmove === 'punish', wade = !punish && e.boss?.cmove !== 'line' && e.boss?.cmove !== 'leeches' && e.boss?.cmove !== 'peat';
  f.tor.rotation.y = e.attack && wade ? (p.swing !== null ? 0.5 - p.swing * 1.1 : p.flare * 0.5) : 0;
  // The arms: each hand to the card's hand (the elbow bends to come that short).
  const T = f.tor.rotation.x, shN: P2 = [6 + lean * 0.7, -33 + crouch / U], shF: P2 = [-3 + lean * 0.4, -33 + crouch / U], h = hands(e, p, shN, now);
  const near = reach(h.near[0] - shN[0], h.near[1] - shN[1]), far = reach(h.far[0] - shF[0], h.far[1] - shF[1]);
  f.aR.rotation.set(near.a + near.bend / 2 - T, 0, flail ? -0.5 : -0.1), u.elbows[0].rotation.x = -near.bend;
  f.aL.rotation.set(far.a + far.bend / 2 - T, 0, flail ? 0.5 : 0.1), u.elbows[1].rotation.x = -far.bend;
  f.wpn.rotation.x = f.off.rotation.x = 0.2;
  void lv;
}

/** Down on its knuckles, belly in the muck, dragging itself along, slow (the drained mud). */
function crawl(f: FoeFig, u: LeechParts, now: number, id: number): void {
  const ph = now * 2.2 + id;
  f.mid.rotation.x = 1.2, f.mid.position.y = 0.2 + Math.sin(ph * 2) * 0.015, f.tor.rotation.x = 0, f.head.rotation.x = -1.0 + Math.sin(ph) * 0.05;
  f.aR.rotation.x = -2.15 + Math.sin(ph) * 0.5, f.aL.rotation.x = -2.15 - Math.sin(ph) * 0.5;
  u.elbows[0].rotation.x = -0.3 - Math.max(0, Math.sin(ph)) * 0.4, u.elbows[1].rotation.x = -0.3 - Math.max(0, -Math.sin(ph)) * 0.4;
  f.legs[0].rotation.x = 0.1 + Math.sin(ph) * 0.15, f.legs[1].rotation.x = 0.1 - Math.sin(ph) * 0.15;
  u.shins.forEach((sh) => (sh.rotation.x = 0.2));
  f.legs[0].rotation.z = 0.12, f.legs[1].rotation.z = -0.12;
}

/** Flat on its back, dazed, in the shallows: head behind, knees drawn up, one arm flung up. */
function lieBack(f: FoeFig, u: LeechParts, now: number): void {
  f.mid.rotation.x = -HALF, f.mid.position.set(0, 0.2 + Math.sin(now * 2) * 0.004, 0);
  f.legs[0].rotation.x = -1.3, f.legs[1].rotation.x = -1.1, u.shins[0].rotation.x = 0.6, u.shins[1].rotation.x = 0.5;
  f.aL.rotation.x = -1.4, f.aL.rotation.z = 0.2, u.elbows[1].rotation.x = -0.4;
  f.aR.rotation.set(0.2, 0, -0.7), u.elbows[0].rotation.x = -0.2;
  f.head.rotation.set(0.25, 0, Math.sin(now * 3) * 0.2);
  u.jaw.rotation.x = 0.2;
}

/** Dead: prone, face down in the mud, arms spread (foepose3d.ts fades it and sinks it). */
function prone(f: FoeFig, u: LeechParts): void {
  f.mid.rotation.x = HALF, f.mid.position.set(0, 0.16, 0), f.tor.rotation.x = 0;
  f.legs[0].rotation.z = 0.15, f.legs[1].rotation.z = -0.15;
  f.aR.rotation.set(0, 0, -1.4), f.aL.rotation.set(0, 0, 1.4), u.elbows[0].rotation.x = -0.2, u.elbows[1].rotation.x = -0.2;
  f.head.rotation.x = -0.4;
}

