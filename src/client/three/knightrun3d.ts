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

/** The pose `dist` (model units walked) into the cycle at `speed` (units a second); `back` runs it in reverse. */
export function runPose(guard: Pose, dist: number, speed: number, back: boolean, carry: Partial<Pose>, gait: Partial<Gait> = {}): Pose {
  const g: Gait = speed > RUN_FROM ? { ...RUN, ...gait } : WALK, k = Math.min(1, speed / RUN_FROM);
  let p = (dist / g.cycle) % 1;
  if (back) p = 1 - p;
  const [zL, lL] = foot(p, g), [zR, lR] = foot((p + 0.5) % 1, g);
  // Lowest just after each landing (a quarter into a foot's time down), highest between steps.
  const bob = Math.cos(2 * Math.PI * 2 * (p - g.down / 4)) * g.bob;
  const turn = Math.sin(2 * Math.PI * p);
  const arms = speed > RUN_FROM ? { ...guard, ...carry } : guard;
  return {
    ...arms,
    legF: zL, legB: zR, liftF: lL, liftB: lR,
    // (Moving, the stance narrows to a walker's track and the feet point where he goes.)
    wide: arms.wide * 0.5 * (1 - k), turn: 0,
    crouch: g.drop + bob, lean: g.lean * k + 0.04, lunge: 0,
    hips: 0.16 * turn * k, yaw: guard.yaw * 0.5 - 0.12 * turn * k,
    // The hips dip on the landing leg's side, the shoulders the other way (apply() tilts the chest against it).
    roll: -0.08 * k * Math.cos(2 * Math.PI * (p - g.down / 4)),
    // The sword carried at the shoulder, bouncing a little; the shield arm swinging a little against the legs. Each
    // forearm trails its upper arm by a beat (shoulder, elbow, wrist: overlap), so the arms whip rather than swing stiff.
    rx: arms.rx + 0.08 * Math.sin(4 * Math.PI * p) * k, rf: arms.rf - 0.12 * k * Math.max(0, Math.sin(4 * Math.PI * p - 1.1)),
    lx: arms.lx + 0.28 * turn * k, lf: arms.lf - 0.15 * Math.max(0, turn) * k - 0.22 * k * Math.max(0, Math.sin(2 * Math.PI * p - 0.9)),
  };
}
