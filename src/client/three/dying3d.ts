/**
 * Some goblins take a moment to die (Kyle, 2026-12-06: "clutch at an arm or drag themselves a little ways"), picked
 * by the goblin's id so everyone sees the same: an arm off and it drops to its knees clutching the stump, rocking,
 * before it goes over; or it goes down on its face and drags itself a little way on its arms, a few pulls, and is
 * still. A goblin cut in two may drag its top half. Drawing only: the room's corpse stays where it fell.
 */
import type * as THREE from 'three';
import type { Enemy } from '../../sim/types';
import type { FoeFig } from './goblins3d';

export type Dying = 'clutch' | 'crawl';

const clamp = (k: number) => Math.min(1, Math.max(0, k));
const ease = (k: number) => 1 - (1 - clamp(k)) ** 2;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** The pulls a crawl takes, how long each, and how far each drags it. */
const PULLS = 3, PULL = 0.6, STEP = 0.16;

/** How this goblin dies slowly, if it does: a goblin on its feet (no boss), by the blow and its id. */
export function dyingOf(e: Enemy, face: boolean): Dying | undefined {
  if (!face || e.boss) return undefined;
  const r = (e.id * 7 + 3) % 4;
  if (e.death === 'opened') return r === 0 ? 'clutch' : r === 1 ? 'crawl' : undefined;
  if (e.death === 'fall' || e.death === 'halve') return r === 1 ? 'crawl' : undefined;
  return undefined;
}

/** How far into its pulls a crawl is (0 to PULLS, each pull easing in), starting `from` seconds in. */
const pulled = (u: number, from: number) => {
  const p = Math.max(0, Math.min(PULLS, (u - from) / PULL)), n = Math.floor(p);
  return n >= PULLS ? PULLS : n + ease(((p - n) - 0.35) / 0.65);
};
/** An arm in a pull: reaching out ahead along the ground, then dragging back under. */
const reach = (u: number, from: number, odd: boolean) => {
  const p = (u - from) / PULL;
  if (p < 0 || p >= PULLS) return 0;
  const n = Math.floor(p), f = p - n;
  return n % 2 === (odd ? 1 : 0) ? (f < 0.35 ? ease(f / 0.35) : 1 - ease((f - 0.35) / 0.65)) : 0;
};

/** Knees, the one hand on the stump, rocking; then over on its face. The sword arm is already off (death3d.ts). */
export function clutch(f: FoeFig, u: number): void {
  const knees = ease(u / 0.3), down = ease((u - 1.5) / 0.35), my = f.mid.userData.y as number, held = 1 - down;
  for (const L of f.legs) L.rotation.x = -1.2 * knees * held;
  f.mid.position.y = lerp(my * (1 - 0.45 * knees), 0.14, down);
  f.mid.rotation.x = 0.5 * knees * held + 1.5 * down;
  f.mid.rotation.z = 0.08 * Math.sin(u * 7) * held;
  f.aL.rotation.set(-1.15 * held - 0.5 * down, 0, -0.85 * held);
  f.head.rotation.x = 0.45 * knees;
}

/** Down on its face, then a few pulls forward on its arms, the legs trailing, and still. */
export function crawl(f: FoeFig, u: number): void {
  const knees = ease(u / 0.2), down = ease((u - 0.1) / 0.3), my = f.mid.userData.y as number;
  for (const L of f.legs) L.rotation.x = -1.0 * knees * (1 - down) + 0.15 * Math.sin(u * 9) * reach(u, 0.6, false);
  f.mid.position.set(0, lerp(my * (1 - 0.45 * knees), 0.14, down), STEP * pulled(u, 0.6));
  f.mid.rotation.x = 1.5 * down;
  // (Face down, an arm straight out ahead is turned right over: about -2.6; it comes back to the side as it pulls.)
  f.aR.rotation.set(-0.5 * down - 2.0 * reach(u, 0.6, false) * down, 0, -0.3 * down);
  f.aL.rotation.set(-0.5 * down - 2.0 * reach(u, 0.6, true) * down, 0, 0.3 * down);
  f.head.rotation.x = -0.6 * down;
}

/** The top half of one cut in two: it lands on its face a little way back and drags itself on its arms. */
export function halfCrawl(top: THREE.Object3D, p0: THREE.Vector3, r0: THREE.Euler, f: FoeFig, u: number, spin: number): void {
  const k = clamp(u / 0.5), e = ease(k);
  top.position.set(p0.x + spin * 0.08 * e, lerp(p0.y, 0.1, k * k) + 0.18 * Math.sin(Math.PI * k), p0.z - 0.5 * e + STEP * pulled(u, 0.8));
  top.rotation.set(r0.x + (1.45 - r0.x) * e, r0.y, r0.z + spin * 0.2 * e);
  f.aR.rotation.set(-0.4 - 2.0 * reach(u, 0.8, false), 0, -0.3);
  f.aL.rotation.set(-0.4 - 2.0 * reach(u, 0.8, true), 0, 0.3);
  f.head.rotation.x = -0.7 * e;
}
