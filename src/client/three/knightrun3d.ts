/**
 * Route 1's knight running and walking, by the run cycle's key poses (contact, down, push, peak; AnimSchool, Animation
 * Mentor, The Animator's Survival Kit): the hips lowest just after a foot lands, highest in the air between steps;
 * the hips turning with the leading leg, the shoulders against them; a lean into the run.
 * The cycle is driven by distance, not time: a planted foot slides back under the hips exactly as far as the ground
 * goes by, so feet never skate, at any speed. Slow (the guard up, or a nudge of the stick) it's a walk: longer on the
 * ground, both feet down at once, less bob. Moving backwards it runs the cycle the other way.
 * Returns a whole-body pose for rigpose3d.ts (its arms the figure's carry while running, bouncing).
 */
import type { Pose } from './rigpose3d';

/** A gait: cycle length (two steps), how long each foot is down, lift, bob, lean and how low the hips ride. */
export interface Gait { cycle: number; down: number; lift: number; bob: number; lean: number; drop: number }

/**
 * Cycle length (two steps), how long each foot is down, lift, bob and lean: walking, and running. Sized to the ground he
 * covers: at the Warrior's pace he goes about 1.3 of his own heights a second, a jog, not a sprint, so a long stride at
 * about 2.3 steps a second on bent knees, low feet and little bounce (a short quick stride read as scurrying).
 * (The feet must reach: half a stride forward of a hip lowered by `drop` stays inside the leg's length.)
 */
// (Not crouched to reach it: that read as a bent-legged shuffle. A runner covers the ground in the air: a short time
// down on a nearly straight leg, a long float between; the knee bends most on the leg swinging through.)
const WALK = { cycle: 1.2, down: 0.6, lift: 0.07, bob: 0.012, lean: 0.05, drop: 0.025 };
const RUN = { cycle: 2.1, down: 0.28, lift: 0.17, bob: 0.03, lean: 0.12, drop: 0.02 };
/** Above this ground speed (the model's units a second) it's a run. */
const RUN_FROM = 1.7;

const smooth = (k: number) => k * k * (3 - 2 * k);

/** One foot: forward of the hip (z) and off the ground (lift), `p` its own place in the cycle. */
function foot(p: number, g: Gait): [number, number] {
  const half = (g.down * g.cycle) / 2;
  if (p < g.down) return [half - (p / g.down) * 2 * half, 0];
  const s = (p - g.down) / (1 - g.down);
  return [-half + smooth(s) * 2 * half, Math.sin(Math.PI * s) * g.lift];
}

/**
 * How a kit runs, from a jog to a sprint (Kyle, 2026-11-29: "a better jog and fast run for each class, the weapons
 * held differently"): `sprint` its arms at full pace (`carry` is the jog's), `pump` how hard each arm drives against
 * the legs [right, left] (a free hand pumps; a hand steadying a shield or a staff hardly moves), `gait` its own sprint.
 */
export interface RunStyle { sprint: Partial<Pose>; pump: [number, number]; gait?: Partial<Gait> }

/** A jog (half a push of the stick, a creep's pace) and a sprint (full pace and more), the gait blended between. */
const JOG: Gait = { cycle: 1.75, down: 0.36, lift: 0.12, bob: 0.025, lean: 0.08, drop: 0.025 };
const SPRINT: Gait = { cycle: 2.7, down: 0.24, lift: 0.24, bob: 0.035, lean: 0.24, drop: 0.045 };
const JOG_V = 1.8, SPRINT_V = 3.4;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
function blend<T extends object>(a: T, b: Partial<T>, k: number): T {
  const o = { ...a } as Record<string, number>;
  for (const [key, v] of Object.entries(b)) o[key] = lerp(o[key] ?? 0, v as number, k);
  return o as T;
}

/**
 * The pose `dist` (model units walked) into the cycle at `speed` (units a second); `back` runs it in reverse. `gait`
 * replaces the whole gait (a careful held walk); `style` is the kit's own run, jog to sprint by speed.
 */
export function runPose(guard: Pose, dist: number, speed: number, back: boolean, carry: Partial<Pose>, gait: Partial<Gait> = {}, style?: RunStyle): Pose {
  const running = speed > RUN_FROM, s = Math.min(1, Math.max(0, (speed - JOG_V) / (SPRINT_V - JOG_V)));
  const sprint = { ...SPRINT, ...style?.gait }, k = Math.min(1, speed / RUN_FROM);
  const g: Gait = !running ? WALK : Object.keys(gait).length ? { ...RUN, ...gait } : style ? blend(JOG, sprint, s) : RUN;
  let p = (dist / g.cycle) % 1;
  if (back) p = 1 - p;
  const [zL, lL] = foot(p, g), [zR, lR] = foot((p + 0.5) % 1, g);
  // Lowest just after each landing (a quarter into a foot's time down), highest between steps.
  const bob = Math.cos(2 * Math.PI * 2 * (p - g.down / 4)) * g.bob;
  // The legs' swing: +1 with the left foot out in front, -1 with the right.
  const swing = Math.cos(2 * Math.PI * p);
  const jog = { ...guard, ...carry }, arms: Pose = !running ? guard : style ? blend(jog, style.sprint, s) : jog;
  // Each arm drives against its opposite leg (the right forward with the left foot), harder the faster; the elbow
  // folds more as the arm comes forward and opens as it goes back, a beat behind (overlap).
  const [pr, pl] = style?.pump ?? [0.08, 0.28], drive = k * (0.6 + 0.6 * s);
  const lag = Math.cos(2 * Math.PI * p - 0.7);
  return {
    ...arms,
    legF: zL, legB: zR, liftF: lL, liftB: lR,
    // (Moving, the stance narrows to a walker's track and the feet point where he goes.)
    wide: arms.wide * 0.5 * (1 - k), turn: 0,
    crouch: g.drop + bob, lean: g.lean * k + 0.04 + arms.lean * 0.3, lunge: 0,
    // The hips turn with the leading leg, the shoulders against them, both more at a sprint.
    hips: 0.16 * swing * k * (1 + 0.5 * s), yaw: guard.yaw * 0.5 * (1 - s) + (arms.yaw - guard.yaw) - 0.12 * swing * k * (1 + 0.5 * s),
    // The hips dip on the landing leg's side, the shoulders the other way (apply() tilts the chest against it).
    roll: -0.08 * k * Math.cos(2 * Math.PI * (p - g.down / 4)),
    rx: arms.rx - pr * drive * swing, rf: arms.rf - pr * drive * 0.5 * Math.max(0, lag),
    lx: arms.lx + pl * drive * swing, lf: arms.lf - pl * drive * 0.6 * Math.max(0, -lag),
  };
}
