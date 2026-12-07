/**
 * How a goblin dies in 2.5D, by what the room says killed it (sim/combat.ts rolls it; Kyle, 2026-12-06: "I do like
 * enemies being chopped in half or executed, should have that for all enemies"):
 * - in two: the top half comes off and goes over backward, the legs stand a beat and fold;
 * - beheaded: the head itself flies off and rolls, the body drops to its knees and falls on its face;
 * - cut open: a red slash across the chest, a stagger, and over backward;
 * - run through, or anything else: knees, then down on its face. Burned: the same, slower, charred.
 * The killing blow's way (../deathways.ts) turns the body to face it, so what comes off goes away from the blade.
 * - burst (a mace, a flail, a big overkill): the figure itself flies apart, head, arms, legs, the trunk and the
 *   weapon each its own way, the blood over it from the gore (its flat flesh bits are skipped in 3D: overlay3d.ts).
 * Every death drops the weapon to clatter beside it. Parts come off by moving to the root (kept in place), and go
 * back if the goblin gets up again (`revive`, the training room). Shattered or drowned: nothing left to draw.
 */
import * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import type { FoeFig } from './goblins3d';
import { deathWay } from '../deathways';
import { CHAR, G } from './mats';
import { flash } from './rig';

interface Cut { part: THREE.Object3D; parent: THREE.Object3D; p: THREE.Vector3; q: THREE.Quaternion; p0: THREE.Vector3; r0: THREE.Euler }
/** A piece flying free of a burst: which way (root space, away from the blow is -z), how far, how high, how long, its spin. */
interface Bit { c: Cut; dx: number; dz: number; far: number; up: number; dur: number; sx: number; sz: number }
interface Death { yaw: number; spin: number; head?: Cut; top?: Cut; arms: Cut[]; bits: Bit[] }

const clamp = (k: number) => Math.min(1, Math.max(0, k));
const ease = (k: number) => 1 - (1 - clamp(k)) ** 2;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const SLASH = G(0xd81a1a), SLAB = new THREE.BoxGeometry(1, 1, 1);

/** Puts back what a death took off. Call before every live pose. */
export function revive(f: FoeFig): void {
  const d = f.root.userData.death as Death | undefined;
  if (!d) return;
  for (const c of [d.head, d.top, ...d.arms, ...d.bits.map((b) => b.c)]) if (c) c.parent.add(c.part), c.part.position.copy(c.p), c.part.quaternion.copy(c.q);
  const s = f.tor.userData.slash as THREE.Mesh | undefined;
  if (s) s.visible = false;
  f.root.userData.death = undefined;
}

/** Takes a part off onto the root, where it is now; null for a part already off or not on the figure. */
function off(f: FoeFig, part: THREE.Object3D | undefined): Cut | undefined {
  if (!part || !part.parent || part.parent === f.root) return undefined;
  const c = { part, parent: part.parent, p: part.position.clone(), q: part.quaternion.clone() };
  f.root.attach(part);
  return { ...c, p0: part.position.clone(), r0: part.rotation.clone() };
}

/** A goblin's death, `u` seconds in (room time). False: nothing to draw. */
export function deathPose(f: FoeFig, e: Enemy): boolean {
  if (e.death === 'shatter' || e.death === 'drown') return false;
  const left = e.actDur - e.actT, u = e.actT;
  if (left <= 0) return false;
  let d = f.root.userData.death as Death | undefined;
  if (!d) {
    const way = deathWay(e.x, e.y);
    f.root.rotation.y = way ? Math.atan2(-way[0], -way[1]) : Math.atan2(e.fx, e.fy);
    d = { yaw: f.root.rotation.y, spin: e.id % 2 ? 1 : -1, arms: [], bits: [] };
    if (e.death === 'burst') burst(f, d);
    else if (e.death === 'halve') d.top = off(f, f.tor);
    if (e.death === 'behead') d.head = off(f, f.head);
    if (e.death !== 'burst') for (const w of [f.wpn, f.off]) if (w.children.length) { const c = off(f, w); if (c) d.arms.push(c); }
    f.root.userData.death = d;
  }
  f.root.rotation.y = d.yaw;
  f.head.visible = true;
  if (d.bits.length) d.bits.forEach((b) => flown(b, u)), (f.mid.position.y = (f.mid.userData.y as number) - 0.3), (f.mid.rotation.z = d.spin * 0.4);
  else if (d.top) halfOver(d.top, u, d.spin), fold(f, u);
  else if (d.head) headOff(d.head, u, d.spin), crumple(f, u, 0.35);
  else if (e.death === 'opened') slashed(f, u);
  else crumple(f, u, e.death === 'burn' ? 0.25 : 0.05);
  for (const c of d.arms) dropped(c, u, d.spin);
  flash(f, e.death === 'burn', CHAR);
  // (Sinking away at the end, as before.)
  if (left < 0.8) f.root.position.y = -0.5 * (1 - left / 0.8);
  return true;
}

/** The top half: up off the legs, over backward, landing on its back a little way off. */
function halfOver(c: Cut, u: number, spin: number): void {
  const k = clamp(u / 0.5), e = ease(k), t = c.part;
  t.position.set(c.p0.x + spin * 0.08 * e, lerp(c.p0.y, 0.12, k * k) + 0.2 * Math.sin(Math.PI * k), c.p0.z - 0.55 * e);
  t.rotation.set(c.r0.x - 1.75 * e, c.r0.y, c.r0.z + spin * 0.5 * e);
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

/** Knees, then down on its face, `wait` seconds after the blow. */
function crumple(f: FoeFig, u: number, wait: number): void {
  const knees = ease((u - wait) / 0.25), down = ease((u - wait - 0.2) / 0.3), my = f.mid.userData.y as number;
  for (const L of f.legs) L.rotation.x = -1.2 * knees * (1 - down);
  f.mid.position.y = lerp(my * (1 - 0.45 * knees), 0.14, down);
  f.mid.rotation.x = 1.5 * down;
  f.aR.rotation.x = f.aL.rotation.x = -0.5 * down;
  f.aR.rotation.z = -0.4 * down;
  f.aL.rotation.z = 0.4 * down;
}

/** Cut open: the slash shows red, it reels back a step and goes over. */
function slashed(f: FoeFig, u: number): void {
  let s = f.tor.userData.slash as THREE.Mesh | undefined;
  if (!s) {
    s = new THREE.Mesh(SLAB, SLASH);
    s.scale.set(0.5, 0.045, 0.03);
    s.position.set(0, 0.2, 0.18);
    s.rotation.z = 0.6;
    f.tor.add(s);
    f.tor.userData.slash = s;
  }
  s.visible = true;
  const reel = ease(u / 0.2), down = ease((u - 0.15) / 0.45), my = f.mid.userData.y as number;
  f.mid.rotation.x = -0.35 * reel * (1 - down) - 1.5 * down;
  f.mid.position.set(0, lerp(my, 0.14, down), -0.12 * reel);
  for (const L of f.legs) L.rotation.x = 0.35 * down;
  f.aR.rotation.x = f.aL.rotation.x = -2.2 * down;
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
  const s = d.spin, go = (part: THREE.Object3D | undefined, dx: number, dz: number, far: number, up: number, dur: number, sx: number, sz: number) => {
    if (part && (part !== f.wpn && part !== f.off ? true : part.children.length > 0)) {
      const c = off(f, part);
      if (c) d.bits.push({ c, dx, dz, far, up, dur, sx, sz });
    }
  };
  go(f.wpn, -0.9, 0.4, 1.0, 0.45, 0.55, 5 * s, 3);
  go(f.off, 0.9, 0.3, 0.9, 0.4, 0.55, -4 * s, 2);
  go(f.aR, -0.85, -0.5, 0.9, 0.55, 0.6, -7, 4 * s);
  go(f.aL, 0.85, -0.5, 0.9, 0.55, 0.6, -6, -4 * s);
  go(f.head, 0.25 * s, -1, 1.25, 0.8, 0.75, -10, 2 * s);
  go(f.tor, 0, -1, 0.55, 0.3, 0.5, -1.6, 0.6 * s);
  f.legs.forEach((L, i) => go(L, i ? -0.75 : 0.75, 0.15, 0.55, 0.3, 0.5, 3, (i ? -2 : 2) * s));
}

/** A burst's piece: out in an arc, landing, then a short skid on. */
function flown(b: Bit, u: number): void {
  const k = clamp(u / b.dur), skid = ease((u - b.dur) / 0.35) * 0.15, l = Math.hypot(b.dx, b.dz) || 1, p = b.c.part, o = b.c.p0;
  const along = b.far * k + skid;
  p.position.set(o.x + (b.dx / l) * along, lerp(o.y, 0.06, k * k) + b.up * Math.sin(Math.PI * k), o.z + (b.dz / l) * along);
  p.rotation.set(b.c.r0.x + b.sx * k, b.c.r0.y, b.c.r0.z + b.sz * k);
}
