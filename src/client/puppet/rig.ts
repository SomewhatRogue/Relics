/**
 * The smooth characters pilot (docs/design/smooth-characters.md): a puppet's joints for a pose. Pure geometry, no
 * drawing. Units: 64 a tile (4 to one of the flat sprites' pixels), the feet at (0, 0), up the screen negative. Side-on
 * the figure faces +x (the caller mirrors it to face left); facing you the hero's right hand is on the screen's left.
 * The pose code's numbers (motion.ts BodyPose: crouch, reach, raise) bend it; the walk comes from the ground covered
 * (`walk`, 0 to 1 a full stride), so the feet plant.
 */
export type Face = 'front' | 'back' | 'side';
export type Pt = [number, number];
/** A limb: where it hangs from, its bend (knee or elbow), its end (ankle or hand). */
export interface Limb { a: Pt; b: Pt; c: Pt }
export interface Rig {
  face: Face;
  /** The pelvis, the top of the chest, the head's middle; how far the body is turned toward its front (side-on). */
  hip: Pt; chest: Pt; head: Pt;
  /** Front and back: the screen's left then right. Side-on: the far one then the near one. */
  legs: [Limb, Limb];
  /** The sword arm, the shield arm. */
  sword: Limb; shield: Limb;
  /** The blade's way on screen (a unit vector, before any mirror) and the cloak's swing behind (-1 to 1). */
  blade: Pt; sway: number;
}

/** Lengths: thigh, shin, upper arm, forearm; the hips' and shoulders' half widths; heights of hip, chest, head. */
export const BONES = { thigh: 30, shin: 28, upper: 22, fore: 20, hipW: 9, shW: 22, hipY: -62, chestY: -100, headY: -118, stride: 26, lift: 11 };

/** The elbow or knee of a two-bone limb from `a` to `c`, bent to `side` (+1 or -1) of the line between them. */
export function bend(a: Pt, c: Pt, l1: number, l2: number, side: number): Pt {
  const dx = c[0] - a[0], dy = c[1] - a[1], d = Math.min(l1 + l2 - 0.01, Math.max(1e-3, Math.hypot(dx, dy)));
  const k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), base = Math.atan2(dy, dx) + side * k;
  return [a[0] + Math.cos(base) * l1, a[1] + Math.sin(base) * l1];
}

/** A limb from `a` reaching for `c` (pulled in to its length), bent to `side`. */
function limb(a: Pt, c: Pt, l1: number, l2: number, side: number): Limb {
  const dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy), max = l1 + l2 - 0.5;
  const end: Pt = d > max ? [a[0] + (dx / d) * max, a[1] + (dy / d) * max] : c;
  return { a, b: bend(a, end, l1, l2, side), c: end };
}

export interface RigIn {
  face: Face;
  /** The walk's place in a stride (0 to 1), and whether walking at all. */
  walk: number; moving: boolean;
  /** The pose code's crouch (0 standing, up to 0.5 low), reach and raise (its pixels, the weapon arm out and up). */
  crouch: number; reach: number; raise: number;
  /** The blade's way on screen as the hand holds it (held.ts's angle seen from above, mirrored already if side-on left). */
  blade: Pt;
  /** How far the sword arm is thrown out along the blade (0 carried at the chest, 1 at full stretch: a blow). */
  out: number;
  /** A slow clock for breathing (seconds). */
  now: number;
}

export function rig(o: RigIn): Rig {
  const B = BONES, ph = o.walk * Math.PI * 2, walking = o.moving;
  // The body rides up and down twice a stride walking; breathes standing.
  const bob = walking ? -Math.abs(Math.sin(ph)) * 3 + 1.5 : Math.sin(o.now * 2.1) * 0.9;
  const sink = Math.max(-0.3, Math.min(0.5, o.crouch)) * 26;
  const hip: Pt = [0, B.hipY + bob + sink], chest: Pt = [0, B.chestY + bob + sink * 0.9], head: Pt = [0, B.headY + bob * 1.1 + sink * 0.9];
  let legs: [Limb, Limb], sword: Limb, shield: Limb;
  // A foot through its stride: forward and back along the ground, lifted on the way forward.
  const foot = (p: number): [number, number] => (walking ? [Math.cos(p) * B.stride * 0.5, -Math.max(0, Math.sin(p)) * B.lift] : [0, 0]);
  const reach = o.reach * 6, raise = o.raise * 6;
  if (o.face === 'side') {
    const far = foot(ph + Math.PI), near = foot(ph);
    legs = [limb([hip[0] - 2, hip[1]], [far[0] - 1, -6 + far[1]], B.thigh, B.shin, -1), limb([hip[0] + 2, hip[1]], [near[0] + 2, -6 + near[1]], B.thigh, B.shin, -1)];
    // The near arm carries the sword at the chest; the far one holds the shield out in front.
    const swing = walking ? Math.sin(ph) * 4 : 0, sh: Pt = [chest[0] + 2, chest[1] + 3];
    sword = limb(sh, [sh[0] + 15 + reach - swing * 0.4, sh[1] + 31 - raise], B.upper, B.fore, 1);
    const fs: Pt = [chest[0] - 4, chest[1] + 3];
    shield = limb(fs, [fs[0] + 22, fs[1] + 26 + swing * 0.3], B.upper, B.fore, 1);
  } else {
    // Facing you or walking away: the feet lift in turn (a stride seen end on), the knees out a little.
    const l = foot(ph), r = foot(ph + Math.PI), s = o.face === 'front' ? 1 : -1;
    legs = [limb([-B.hipW, hip[1]], [-B.hipW - 1, -6 + l[1] - l[0] * 0.12 * s], B.thigh, B.shin, 1), limb([B.hipW, hip[1]], [B.hipW + 1, -6 + r[1] - r[0] * 0.12 * s], B.thigh, B.shin, -1)];
    // Facing you the sword hand is on the screen's left; walking away, on the right.
    const sx = o.face === 'front' ? -1 : 1, swing = walking ? Math.sin(ph) * 2 : 0;
    const ss: Pt = [sx * B.shW, chest[1] + 4], hs: Pt = [-sx * B.shW, chest[1] + 4];
    sword = limb(ss, [ss[0] + sx * (2 + reach * 0.5), ss[1] + 26 - raise + swing], B.upper, B.fore, sx > 0 ? -1 : 1);
    shield = limb(hs, [hs[0] - sx * 3, hs[1] + 30 - swing], B.upper, B.fore, sx > 0 ? 1 : -1);
  }
  // In a blow the hand goes out along the blade from the shoulder.
  if (o.out > 0) {
    const a = sword.a, k = o.out * (B.upper + B.fore - 6), carried = sword.c;
    const to: Pt = [carried[0] + (a[0] + o.blade[0] * k - carried[0]) * o.out, carried[1] + (a[1] + o.blade[1] * k - carried[1]) * o.out];
    sword = limb(a, to, B.upper, B.fore, o.face === 'back' ? -1 : 1);
  }
  return { face: o.face, hip, chest, head, legs, sword, shield, blade: o.blade, sway: walking ? Math.sin(ph * 2) * 0.5 - 0.5 : Math.sin(o.now * 1.3) * 0.15 };
}
