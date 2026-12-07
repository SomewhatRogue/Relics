/**
 * How a goblin dies in 2.5D, by what the room says killed it (sim/combat.ts rolls it; Kyle, 2026-12-06: "I do like
 * enemies being chopped in half or executed, should have that for all enemies"):
 * - in two: the top half comes off and goes over backward, the legs stand a beat and fold;
 * - beheaded: the head itself flies off and rolls, the body drops to its knees and falls on its face;
 * - cut open: a red slash across the chest, a stagger, and over backward;
 * - run through, or anything else: knees, then down on its face. Burned: the same, slower, charred.
 * The killing blow's way (../deathways.ts) turns the body to face it, so what comes off goes away from the blade.
 * Every death drops the weapon to clatter beside it. Parts come off by moving to the root (kept in place), and go
 * back if the goblin gets up again (`revive`, the training room). Burst, shattered or drowned: nothing left to draw.
 */
import * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import type { FoeFig } from './goblins3d';
import { deathWay } from '../deathways';
import { CHAR, G } from './mats';
import { flash } from './rig';

interface Cut { part: THREE.Object3D; parent: THREE.Object3D; p: THREE.Vector3; q: THREE.Quaternion; p0: THREE.Vector3; r0: THREE.Euler }
interface Death { yaw: number; spin: number; head?: Cut; top?: Cut; arms: Cut[] }

const clamp = (k: number) => Math.min(1, Math.max(0, k));
const ease = (k: number) => 1 - (1 - clamp(k)) ** 2;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const SLASH = G(0xd81a1a), SLAB = new THREE.BoxGeometry(1, 1, 1);

/** Puts back what a death took off. Call before every live pose. */
export function revive(f: FoeFig): void {
  const d = f.root.userData.death as Death | undefined;
  if (!d) return;
  for (const c of [d.head, d.top, ...d.arms]) if (c) c.parent.add(c.part), c.part.position.copy(c.p), c.part.quaternion.copy(c.q);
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
  if (e.death === 'burst' || e.death === 'shatter' || e.death === 'drown') return false;
  const left = e.actDur - e.actT, u = e.actT;
  if (left <= 0) return false;
  let d = f.root.userData.death as Death | undefined;
  if (!d) {
    const way = deathWay(e.x, e.y);
    f.root.rotation.y = way ? Math.atan2(-way[0], -way[1]) : Math.atan2(e.fx, e.fy);
    d = { yaw: f.root.rotation.y, spin: e.id % 2 ? 1 : -1, arms: [] };
    if (e.death === 'halve') d.top = off(f, f.tor);
    if (e.death === 'behead') d.head = off(f, f.head);
    for (const w of [f.wpn, f.off]) if (w.children.length) { const c = off(f, w); if (c) d.arms.push(c); }
    f.root.userData.death = d;
  }
  f.root.rotation.y = d.yaw;
  f.head.visible = true;
  if (d.top) halfOver(d.top, u, d.spin), fold(f, u);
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
