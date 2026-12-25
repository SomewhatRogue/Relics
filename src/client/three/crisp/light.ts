/**
 * How lit a crisp figure is: the room's real lights (lights3d.ts: the fill, the sun or moon, the torches and spells) added
 * up once at its middle, stepped, never bleached past its own paint and never lost in the dark. And where the light
 * comes from: the key stays upper left, as in the tile art, and swings part way toward a fire that is near.
 */
import * as THREE from 'three';
import { PITCH_DEG } from '../../tilelook';
import { plainDecay } from '../post';
import { KEY, type Wear } from './paint';

/** The lights as lights3d.ts holds them. */
export interface RoomLights { group: THREE.Object3D; amb: THREE.AmbientLight; sky: THREE.DirectionalLight }
const PITCH = (PITCH_DEG * Math.PI) / 180;
/** This much light (the world's own sum on a flat floor) is plain daylight: the paint as it was mixed. */
const DAY = 1.62;
const FLOOR = 0.42, CAP = 1.15, STEP = 0.09, TINT = 0.32;

/** The world's light to the figure's: straight up to daylight, then a shoulder to the cap; a floor under the night. */
export function level(sum: number): number {
  const x = (sum / DAY) ** 0.8;
  return Math.max(FLOOR, x < 0.95 ? x : 0.95 + (CAP - 0.95) * (1 - Math.exp(-(x - 0.95) / (CAP - 0.95))));
}

export interface Lit { at: number; key: THREE.Vector3 }
export const newLit = (): Lit => ({ at: -1, key: KEY.clone() });
const d = new THREE.Vector3(), fire = new THREE.Vector3(), rgb = [0, 0, 0], lum = (r: number, g: number, b: number) => r * 0.3 + g * 0.59 + b * 0.11;

/** Light the figure standing at (x, y, z), its middle about `up` over its feet. `s` is its own memory, so a step holds. */
export function light(w: Wear, s: Lit, l: RoomLights, x: number, y: number, z: number, dt: number, up = 0.9): void {
  const a = l.amb.color, sky = l.sky, ka = l.amb.intensity / Math.PI;
  d.copy(sky.position).sub(sky.target.position).normalize();
  w.uSun.value.copy(d);
  // (An upright body's share: the sun as on the floor, wrapped the way post.ts wraps it.)
  const ks = (sky.intensity / Math.PI) * (d.y * 0.6 + 0.4);
  rgb[0] = a.r * ka + sky.color.r * ks, rgb[1] = a.g * ka + sky.color.g * ks, rgb[2] = a.b * ka + sky.color.b * ks;
  const sun = lum(sky.color.r, sky.color.g, sky.color.b) * ks;
  let near = 0;
  fire.set(0, 0, 0);
  for (const o of l.group.children) {
    const p = o as THREE.PointLight;
    if (!p.isPointLight || p.intensity <= 0) continue;
    d.set(p.position.x - x, p.position.y - y - up, p.position.z - z);
    const r = d.length(), k = (Math.max(0, 1 - r / p.distance) ** plainDecay(p.decay) * p.intensity * 0.8) / Math.PI;
    // (Written so a light with no sane place, a NaN, is passed over too: it would stay with the figure for good.)
    if (!(k > 0)) continue;
    const c = p.color, g = lum(c.r, c.g, c.b) * k;
    rgb[0] += c.r * k, rgb[1] += c.g * k, rgb[2] += c.b * k, (near += g);
    fire.addScaledVector(d, g / Math.max(0.3, r));
  }
  const sum = lum(rgb[0], rgb[1], rgb[2]), want = level(sum), mx = Math.max(rgb[0], rgb[1], rgb[2], 1e-3);
  if (s.at < 0 || Math.abs(want - s.at) > STEP * 0.7) s.at = Math.max(FLOOR, Math.round(want / STEP) * STEP);
  w.uLit.value.setRGB(1 + (rgb[0] / mx - 1) * TINT, 1 + (rgb[1] / mx - 1) * TINT, 1 + (rgb[2] / mx - 1) * TINT).multiplyScalar(Math.min(CAP, s.at));
  w.uSunK.value = sun / Math.max(1e-3, sum);
  // The key toward the fire, in the camera's axes (it only ever tilts), kept in front of him: his face never all dark.
  d.copy(KEY);
  if (near > 0.02 && fire.lengthSq() > 1e-6) {
    fire.normalize();
    const cp = Math.cos(PITCH), sp = Math.sin(PITCH), fy = fire.y * cp - fire.z * sp, fz = fire.y * sp + fire.z * cp;
    d.lerp(fire.set(fire.x, Math.max(0.25, fy), Math.max(0.3, fz)).normalize(), 0.7 * Math.min(1, (1.6 * near) / sum)).normalize();
  }
  s.key.lerp(d, dt > 0 ? 1 - Math.exp(-dt / 0.15) : 1).normalize();
  w.uKey.value.copy(s.key);
}
