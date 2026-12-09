/**
 * How a whole goblin's body goes down in 2.5D (death3d.ts picks which): to its knees and onto its face, or thrown over
 * backward along the blow. Either way it DROPS (Kyle, 2026-12-08: no deflating): faster all the way down, stopped dead
 * where it lands, the limbs slapping down a frame after the body. It used to ease into the ground, which read as a body
 * let down gently.
 */
import type { FoeFig } from './goblins3d';

const clamp = (k: number) => Math.min(1, Math.max(0, k));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Falling: faster all the way down, no easing into the ground. */
const drop = (k: number) => clamp(k) ** 2;

/** Knees, then down on its face, `wait` seconds after the blow. */
export function crumple(f: FoeFig, u: number, wait: number): void {
  const knees = drop((u - wait) / 0.14), down = drop((u - wait - 0.1) / 0.2), my = f.mid.userData.y as number, hit = u - wait - 0.3;
  for (const L of f.legs) L.rotation.x = -1.2 * knees * (1 - down);
  f.mid.position.y = lerp(my * (1 - 0.45 * knees), 0.14, down);
  f.mid.rotation.x = 1.5 * down;
  // (The arms come down a frame after the body: still flung out ahead as it lands, then flat.)
  f.aR.rotation.x = f.aL.rotation.x = -0.5 * down - (hit >= 0 && hit < 0.06 ? 0.3 : 0);
  f.aR.rotation.z = -0.4 * down;
  f.aL.rotation.z = 0.4 * down;
}

/**
 * Cut down where it stood: over backward along the blow (the body was turned to face the blade), stiff, its head
 * whipped back and its arms thrown up; it hits the ground flat on its back a little way off, at full speed, and lies
 * as it landed, the arms and a leg slapping down a frame after the body.
 */
export function dropBack(f: FoeFig, u: number, spin: number): void {
  const T = 0.22, k = clamp(u / T), g = k * k, my = f.mid.userData.y as number, landed = u >= T, late = u >= T + 0.06;
  f.mid.rotation.set(-1.52 * g, 0, spin * 0.12 * g);
  f.mid.position.set(0, lerp(my, 0.13, g), -0.5 * k);
  f.head.rotation.x = landed ? 0.15 : -0.9 * (1 - g);
  f.aR.rotation.set(late ? -2.7 : -1.3, 0, late ? -0.7 : -0.5);
  f.aL.rotation.set(late ? -2.4 : -1.5, 0, late ? 1.0 : 0.6);
  f.legs[0].rotation.set(landed ? (late ? -0.1 : -0.5) : -0.6 * k, 0, late ? 0.35 : 0.1);
  if (f.legs[1]) f.legs[1].rotation.set(landed ? 0 : -0.25 * k, 0, late ? -0.2 : -0.05);
}
