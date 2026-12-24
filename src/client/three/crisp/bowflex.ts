/**
 * How a bow bends: each limb three stiff lengths, turned back toward the archer by the string. The string never stretches, so
 * how far it is pulled says how far the limbs come round. Lengths in the figure's own units; +y up the bow, +z the way it shoots. Pure.
 */
export interface Limbs {
  /** From the grip's middle to where a limb starts, and each of its three lengths. */
  grip: number; seg: number;
  /** How far each length leans back when the bow is strung and at rest, and how much more by the time it is hard drawn (radians). */
  rest: readonly [number, number, number]; give: readonly [number, number, number];
}
/** Where a limb's three lengths start, how each leans, and its tip. */
export interface Limb { y: number[]; z: number[]; a: number[]; tipY: number; tipZ: number }
export const newLimb = (): Limb => ({ y: [0, 0, 0], z: [0, 0, 0], a: [0, 0, 0], tipY: 0, tipZ: 0 });

/** The limb at `k` of a hard draw. */
export function limbAt(o: Limb, l: Limbs, k: number): Limb {
  let y = l.grip, z = 0;
  for (let i = 0; i < 3; i++) {
    const a = l.rest[i] + l.give[i] * k;
    (o.y[i] = y), (o.z[i] = z), (o.a[i] = a);
    (y += Math.cos(a) * l.seg), (z -= Math.sin(a) * l.seg);
  }
  (o.tipY = y), (o.tipZ = z);
  return o;
}
/** How far behind the grip the string lies at rest. */
export const brace = (l: Limbs): number => -limbAt(spare, l, 0).tipZ;
const spare = newLimb();

/** The limb with the string drawn `d` behind the grip: bent till the half string is its own length again. */
export function drawn(o: Limb, l: Limbs, d: number): Limb {
  const half = limbAt(o, l, 0).tipY;
  if (d <= -o.tipZ) return o;
  let lo = 0, hi = 1.4;
  for (let i = 0; i < 14; i++) {
    const k = (lo + hi) / 2;
    limbAt(o, l, k);
    Math.hypot(o.tipY, d + o.tipZ) > half ? (lo = k) : (hi = k);
  }
  return limbAt(o, l, (lo + hi) / 2);
}
