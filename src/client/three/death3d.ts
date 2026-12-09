/**
 * How a goblin dies in 2.5D, by what the room says killed it (sim/combat.ts rolls it; Kyle, 2026-12-06: "I do like
 * enemies being chopped in half or executed, should have that for all enemies"):
 * - in two: the top half comes off and goes over backward, the legs stand a beat and fold;
 * - beheaded: the head itself flies off and rolls, the body drops to its knees and falls on its face;
 * - cut down: a limb off, the sword arm flying with its weapon still in the hand (a wolf's or a spider's leg), and
 *   down on its face (Kyle, 2026-12-06: no red line, "actually separated, like missing limbs or cut in half");
 * - run through, or anything else: thrown over backward along the blow, flat on its back, and still (2026-12-08: a
 *   death drops, it does not deflate). Burned: to its knees and down on its face, slower, charred.
 * The killing blow's way (../deathways.ts) turns the body to face it, so what comes off goes away from the blade.
 * - burst (a mace, a flail, a big overkill): the figure itself flies apart, head, arms, legs, the trunk and the
 *   weapon each its own way, the blood over it from the gore (its flat flesh bits are skipped in 3D: overlay3d.ts).
 * Some goblins take a moment, clutching the stump or dragging themselves a little way (dying3d.ts).
 * Not every body falls on its face: a wolf rolls onto its side, a spider flips onto its back with its legs curling,
 * the log carriers topple sideways with their log (a cut there takes the front one).
 * Every death drops the weapon to clatter beside it. Parts come off by moving to the root (kept in place), and go
 * back if the goblin gets up again (`revive`, the training room). Shattered or drowned: nothing left to draw.
 */
import * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import type { FoeFig } from './goblins3d';
import { deathWay } from '../deathways';
import { CHAR } from './mats';
import { HIT_FLASH, flash } from './rig';
import { clutch, crawl, dyingOf, halfCrawl, type Dying } from './dying3d';
import { crumple, dropBack } from './deathfall3d';

interface Cut { part: THREE.Object3D; parent: THREE.Object3D; p: THREE.Vector3; q: THREE.Quaternion; p0: THREE.Vector3; r0: THREE.Euler }
/** A piece flying free of a burst: which way (root space, away from the blow is -z), how far, how high, how long, its spin. */
interface Bit { c: Cut; dx: number; dz: number; far: number; up: number; dur: number; sx: number; sz: number }
interface Death { yaw: number; spin: number; head?: Cut; top?: Cut; arms: Cut[]; bits: Bit[]; lost: Bit[]; dying?: Dying }
/** How the body goes down: a goblin on its face, a wolf or the log carriers on the side, a spider on its back. */
type Fall = 'face' | 'side' | 'back';
const fallOf = (e: Enemy): Fall => (e.kind === 'spider' || e.kind === 'brood' ? 'back' : e.variant === 'wolf' || e.variant === 'log' ? 'side' : 'face');

const clamp = (k: number) => Math.min(1, Math.max(0, k));
const ease = (k: number) => 1 - (1 - clamp(k)) ** 2;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** A corpse laid out with the map (the tutorial's: sim/wood.ts) never runs its clock: shown as it ends. */
const LAID = 1e6;

/** Puts back what a death took off. Call before every live pose. */
export function revive(f: FoeFig): void {
  const d = f.root.userData.death as Death | undefined;
  if (!d) return;
  for (const c of [d.head, d.top, ...d.arms, ...[...d.bits, ...d.lost].map((b) => b.c)]) if (c) c.parent.add(c.part), c.part.position.copy(c.p), c.part.quaternion.copy(c.q);
  f.root.userData.death = undefined;
}

/** Takes a part off onto the root, where it is now; null for a part already off or not on the figure. */
function off(f: FoeFig, part: THREE.Object3D | undefined): Cut | undefined {
  if (!part || !part.parent || part.parent === f.root) return undefined;
  const c = { part, parent: part.parent, p: part.position.clone(), q: part.quaternion.clone() };
  f.root.attach(part);
  return { ...c, p0: part.position.clone(), r0: part.rotation.clone() };
}

/**
 * A goblin's death, `u` seconds in (its own act's time). False: nothing to draw. `t`: the room's clock, for the killing
 * blow's white (the act's time stands still through the room's hitstop, so timed by it the white held three frames).
 */
export function deathPose(f: FoeFig, e: Enemy, t?: number): boolean {
  if (e.death === 'shatter' || e.death === 'drown') return false;
  const left = e.actDur - e.actT, u = e.actDur >= LAID ? 9 : e.actT;
  if (left <= 0) return false;
  let d = f.root.userData.death as Death | undefined;
  if (!d) {
    const way = deathWay(e.x, e.y);
    f.root.rotation.y = way ? Math.atan2(-way[0], -way[1]) : Math.atan2(e.fx, e.fy);
    d = { yaw: f.root.rotation.y, spin: e.id % 2 ? 1 : -1, arms: [], bits: [], lost: [] };
    const fall = fallOf(e);
    d.dying = dyingOf(e, fall === 'face');
    if (e.death === 'opened') lop(f, d, fall);
    if (e.death === 'burst') burst(f, d);
    else if (e.death === 'halve') d.top = off(f, f.tor);
    if (e.death === 'behead') d.head = off(f, f.head);
    if (e.death !== 'burst') for (const w of [f.wpn, f.off]) if (w.children.length && w.parent !== f.root && !d.lost.some((b) => b.c.part === w.parent)) { const c = off(f, w); if (c) d.arms.push(c); }
    f.root.userData.death = d;
  }
  f.root.rotation.y = d.yaw;
  f.head.visible = true;
  const fall = fallOf(e);
  if (fall !== 'face') {
    if (d.top) halfOver(d.top, u, d.spin, fall === 'side');
    else if (d.head) headOff(d.head, u, d.spin);
    for (const c of d.arms) dropped(c, u, d.spin);
    (fall === 'side' ? roll : flip)(f, u, d.bits.length ? 0 : 0.1, d.spin);
  } else if (d.bits.length) (f.mid.position.y = (f.mid.userData.y as number) - 0.3), (f.mid.rotation.z = d.spin * 0.4);
  else if (d.top) (d.dying ? halfCrawl(d.top.part, d.top.p0, d.top.r0, f, u, d.spin) : halfOver(d.top, u, d.spin)), fold(f, u);
  else if (d.head) headOff(d.head, u, d.spin), crumple(f, u, 0.35);
  // (Some take a moment: clutching the stump, or dragging themselves a little way: dying3d.ts.)
  else if (d.dying === 'clutch') clutch(f, u);
  else if (d.dying === 'crawl') crawl(f, u);
  // (Cut down where it stood: over backward along the blow, flat on the ground, and still. Burned: to its knees and down.)
  else if (e.death === 'burn' || e.death === 'opened') crumple(f, u, e.death === 'burn' ? 0.25 : 0.03);
  else dropBack(f, u, d.spin);
  if (fall === 'face') for (const c of d.arms) dropped(c, u, d.spin);
  // (What flies free last, so the body's own pose never moves a piece already off it.)
  for (const b of [...d.bits, ...d.lost]) flown(b, u);
  // (The killing blow's white, on the body's own shape, as any hit's: rig.ts.)
  if ((t !== undefined ? t - e.hitAt < HIT_FLASH : u < HIT_FLASH) && e.death !== 'burn') flash(f, true);
  else flash(f, e.death === 'burn', CHAR);
  // (Sinking away at the end, as before.)
  if (left < 0.8) f.root.position.y = -0.5 * (1 - left / 0.8);
  return true;
}

/**
 * The top half: up off the legs, over backward, landing on its back a little way off. A beast's front half (`side`)
 * is thrown out to the side instead, rolling over as it lands.
 */
function halfOver(c: Cut, u: number, spin: number, side = false): void {
  const k = clamp(u / 0.5), e = ease(k), t = c.part, lie = side ? 0.06 : 0.12;
  if (side) t.position.set(c.p0.x + spin * 0.5 * e, lerp(c.p0.y, lie, k * k) + 0.18 * Math.sin(Math.PI * k), c.p0.z + 0.1 * e);
  else t.position.set(c.p0.x + spin * 0.08 * e, lerp(c.p0.y, lie, k * k) + 0.2 * Math.sin(Math.PI * k), c.p0.z - 0.55 * e);
  if (side) t.rotation.set(c.r0.x - 0.2 * e, c.r0.y + spin * 0.6 * e, c.r0.z + spin * 1.6 * e);
  else t.rotation.set(c.r0.x - 1.75 * e, c.r0.y, c.r0.z + spin * 0.5 * e);
}

/** The legs left standing: a beat, then they fold. */
function fold(f: FoeFig, u: number): void {
  const k = ease((u - 0.35) / 0.3), my = f.mid.userData.y as number;
  for (const L of f.legs) L.rotation.x = -1.3 * k;
  f.mid.position.y = my * (1 - 0.6 * k);
  f.mid.rotation.x = 0.55 * k;
}

/** The head: up and back in an arc, landing and rolling on. */
function headOff(c: Cut, u: number, spin: number): void {
  const k = clamp(u / 0.6), r = ease((u - 0.6) / 0.6), h = c.part;
  h.position.set(c.p0.x + spin * 0.15 * k, lerp(c.p0.y, 0.1, k) + 0.5 * Math.sin(Math.PI * k), c.p0.z - 0.75 * k - 0.2 * r);
  h.rotation.set(c.r0.x - 7 * k - 2 * r, c.r0.y + spin * 1.2 * k, c.r0.z);
}

/** The weapon: out of the hand, down beside the body with a clatter (one small bounce), lying flat. */
function dropped(c: Cut, u: number, spin: number): void {
  const k = clamp(u / 0.4), b = u > 0.4 && u < 0.58 ? 0.05 * Math.sin((Math.PI * (u - 0.4)) / 0.18) : 0, w = c.part;
  w.position.set(c.p0.x + spin * 0.12 * k, lerp(c.p0.y, 0.04, k * k) + 0.1 * Math.sin(Math.PI * k) + b, c.p0.z + 0.1 * k);
  w.rotation.set(lerp(c.r0.x, Math.PI / 2, ease(k)), c.r0.y + spin * 1.5 * k, c.r0.z);
}

/**
 * Burst: everything off, the weapons first, then the arms (from the trunk), the head, the trunk, the legs, each sent its
 * own way: the head highest and furthest back, the arms and legs out to their own sides, the trunk back and down.
 */
function burst(f: FoeFig, d: Death): void {
  const s = d.spin, go = (part: THREE.Object3D | undefined, dx: number, dz: number, far: number, up: number, dur: number, sx: number, sz: number) => fling(f, d.bits, part, dx, dz, far, up, dur, sx, sz);
  go(f.wpn, -0.9, 0.4, 1.0, 0.45, 0.55, 5 * s, 3);
  go(f.off, 0.9, 0.3, 0.9, 0.4, 0.55, -4 * s, 2);
  go(f.aR, -0.85, -0.5, 0.9, 0.55, 0.6, -7, 4 * s);
  go(f.aL, 0.85, -0.5, 0.9, 0.55, 0.6, -6, -4 * s);
  go(f.head, 0.25 * s, -1, 1.25, 0.8, 0.75, -10, 2 * s);
  go(f.tor, 0, -1, 0.55, 0.3, 0.5, -1.6, 0.6 * s);
  f.legs.forEach((L, i) => go(L, i % 2 ? -0.75 : 0.75, i > 1 ? -0.3 : 0.15, 0.55, 0.3, 0.5, 3, (i % 2 ? -2 : 2) * s));
  // (A wolf's back half, with the tail on it.)
  go(f.root.userData.hind as THREE.Group | undefined, -0.2 * s, 0.6, 0.45, 0.25, 0.5, 1.5, s);
}

/** A burst's piece: out in an arc, landing, then a short skid on. */
function flown(b: Bit, u: number): void {
  const k = clamp(u / b.dur), skid = ease((u - b.dur) / 0.35) * 0.15, l = Math.hypot(b.dx, b.dz) || 1, p = b.c.part, o = b.c.p0;
  const along = b.far * k + skid;
  p.position.set(o.x + (b.dx / l) * along, lerp(o.y, 0.06, k * k) + b.up * Math.sin(Math.PI * k), o.z + (b.dz / l) * along);
  p.rotation.set(b.c.r0.x + b.sx * k, b.c.r0.y, b.c.r0.z + b.sz * k);
}

/** A wolf or the log carriers: over onto the side, legs gone slack. */
function roll(f: FoeFig, u: number, wait: number, spin: number): void {
  const k = ease((u - wait) / 0.35), my = f.mid.userData.y as number;
  f.mid.rotation.z = spin * 1.45 * k;
  f.mid.position.y = lerp(my, my * 0.4, k);
  for (const L of f.legs) L.rotation.x = 0.35 * k;
}

/** A spider: up and over onto its back, the legs curling in. */
function flip(f: FoeFig, u: number, wait: number, spin: number): void {
  const k = ease((u - wait) / 0.4), my = f.mid.userData.y as number, legs = (f.root.userData.spiderLegs ?? []) as { hip: THREE.Object3D; knee: THREE.Object3D }[];
  f.mid.rotation.z = spin * Math.PI * k;
  f.mid.position.y = my + 0.25 * Math.sin(Math.PI * clamp((u - wait) / 0.4));
  for (const L of legs) (L.hip.rotation.x = 0.6 * k), (L.knee.rotation.x = -1.4 * k);
}

/** Takes `part` off and sends it flying (a weapon pivot only if it holds something). */
function fling(f: FoeFig, into: Bit[], part: THREE.Object3D | undefined, dx: number, dz: number, far: number, up: number, dur: number, sx: number, sz: number): void {
  if (!part || ((part === f.wpn || part === f.off) && !part.children.length)) return;
  const c = off(f, part);
  if (c) into.push({ c, dx, dz, far, up, dur, sx, sz });
}

/** Cut down: a goblin's sword arm off, the weapon still in its fist; a wolf's foreleg; a spider's front pair. */
function lop(f: FoeFig, d: Death, fall: Fall): void {
  const s = d.spin;
  if (fall === 'face') fling(f, d.lost, f.aR, -1, -0.35, 0.75, 0.45, 0.5, -5, 3 * s);
  else if (fall === 'side') fling(f, d.lost, f.legs[0], 1, 0.3, 0.6, 0.35, 0.45, 4, 2 * s);
  else f.legs.slice(0, 2).forEach((L, i) => fling(f, d.lost, L, i ? -1 : 1, 0.4, 0.6, 0.35, 0.45, 4, (i ? -2 : 2) * s));
}
