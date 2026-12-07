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
export interface Gait { cycle: number; down: number; lift: number; bob: number; lean: number; drop: number; /** The weight shifted side to side, foot to foot (0.07 if not said). */ sway?: number }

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
/** The most a walking arm swings from the shoulder (radians each way). */
const WALK_SWING = 0.22;
/** Above this ground speed (the model's units a second) it's a run. */
const RUN_FROM = 1.7;

const smooth = (k: number) => k * k * (3 - 2 * k);

/**
 * One foot: forward of the hip (z) and off the ground (lift), `p` its own place in the cycle. (Rebuilt 2026-11-29 on
 * running biomechanics after Kyle's "goose stepping": the foot lands only a little ahead of the hips and pushes off well
 * behind them; in the swing the heel comes up high behind and folds under (the knee bends up to about 125 degrees mid
 * swing), the knee drives through, and only then does the shin unfold to land. A straight leg swung forward low is
 * the goose step.)
 */
function foot(p: number, g: Gait): [number, number] {
  const span = g.down * g.cycle, front = span * 0.38, back = span - front;
  if (p < g.down) return [front - (p / g.down) * span, 0];
  const s = (p - g.down) / (1 - g.down);
  // Lingers behind while the heel tucks up, then the knee drives it through and out to land.
  return [-back + span * smooth(s) ** 1.5, Math.sin(Math.PI * s ** 0.65) * g.lift];
}

/**
 * How a kit runs, from a jog to a sprint (Kyle, 2026-11-29: "a better jog and fast run for each class, the weapons
 * held differently"): `sprint` its arms at full pace (`carry` is the jog's), `pump` how hard each arm drives against
 * the legs [right, left] (a free hand pumps; a hand steadying a shield or a staff hardly moves), `gait` its own sprint.
 */
export interface RunStyle { sprint: Partial<Pose>; pump: [number, number]; gait?: Partial<Gait>; full?: number; /** The kit's own jog, over the common one. */ jog?: Partial<Gait>; /** In town: the bounce and the hip roll kept small (TOWN_CALM). */ calm?: boolean }

/** A jog (half a push of the stick, a creep's pace) and a sprint (full pace and more), the gait blended between. */
const JOG: Gait = { cycle: 2.0, down: 0.34, lift: 0.22, bob: 0.045, lean: 0.11, drop: 0.04 };
const SPRINT: Gait = { cycle: 2.8, down: 0.26, lift: 0.36, bob: 0.06, lean: 0.22, drop: 0.055 };
const JOG_V = 1.8, SPRINT_V = 3.4;
/** Every run's stride against the gaits above: cycle length, the share of it on the ground, lift and float. */
const STRIDE = { cycle: 1.38, down: 0.82, lift: 1.15, bob: 1.25 };
/** In town the heavy kits' bounce capped (Kyle, 2026-12-07: the Warrior "bounces around town ... I want it cleaner"):
 *  the hips' rise and fall, how low they ride, the side to side roll and the knee lift, all at most these. */
const TOWN_CALM = { bob: 0.03, drop: 0.035, sway: 0.05, lift: 0.22 };
/** Above this (the model's units a second) it's a sprint: weapons go away (rigpose3d.ts stowing). */
export const SPRINT_FROM = SPRINT_V * 0.85;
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
  // (Jog to sprint by the kit's own top pace when it's given: a slow kit at full stick still sprints.)
  const lo = style?.full ? style.full * 0.5 : JOG_V, hi = style?.full ? style.full * 0.92 : SPRINT_V;
  // (Walking below about two thirds of the kit's full pace, Kyle 2026-11-29 "pace by stick push": a light push walks.)
  const running = speed > (style?.full ? style.full * 0.66 : RUN_FROM), s = Math.min(1, Math.max(0, (speed - lo) / (hi - lo)));
  const sprint = { ...SPRINT, ...style?.gait }, k = Math.min(1, speed / RUN_FROM);
  let g: Gait = !running ? WALK : Object.keys(gait).length ? { ...RUN, ...gait } : style ? blend({ ...JOG, ...style.jog }, sprint, s) : RUN;
  // (Every run's stride lengthened, Kyle 2026-11-29: "the legs move too fast ... the ground covered doesn't match,
  // should be more solid": about a third fewer steps for the same ground, a shorter share of each on the ground so the
  // planted foot's reach stays inside the leg, and more float and a heavier landing between.)
  if (running && !Object.keys(gait).length) g = { ...g, cycle: g.cycle * STRIDE.cycle, down: g.down * STRIDE.down, lift: g.lift * STRIDE.lift, bob: g.bob * STRIDE.bob };
  if (running && style?.calm) g = { ...g, bob: Math.min(g.bob, TOWN_CALM.bob), drop: Math.min(g.drop, TOWN_CALM.drop), sway: Math.min(g.sway ?? 0.07, TOWN_CALM.sway), lift: Math.min(g.lift, TOWN_CALM.lift) };
  let p = (dist / g.cycle) % 1;
  if (back) p = 1 - p;
  const [zL, lL] = foot(p, g), [zR, lR] = foot((p + 0.5) % 1, g);
  // Weight: the hips drop hard as each foot takes the load (fast in, quickest early in the stance) and rise through
  // the push into the air between steps, where he hangs highest (a run's float). Walking, the old gentle bob.
  const load = (q: number) => (q < g.down ? Math.sin(Math.PI * Math.min(1, (q / g.down) * 1.6)) ** 0.6 : 0);
  const bob = !running ? Math.cos(2 * Math.PI * 2 * (p - g.down / 4)) * g.bob : g.bob * (1.5 * Math.max(load(p), load((p + 0.5) % 1)) - 0.5);
  // The legs' swing: +1 with the left foot out in front, -1 with the right.
  const swing = Math.cos(2 * Math.PI * p), late = Math.cos(2 * Math.PI * p - 0.5);
  const jog = { ...guard, ...carry }, arms: Pose = !running ? guard : style ? blend(jog, style.sprint, s) : jog;
  // The arms pump from the shoulder against the opposite leg, the elbow held near a right angle: forward, the hand
  // comes up toward the chin; back, it passes the hip and the elbow opens a little, a beat late (sprint coaching:
  // "hip to lip"; Animation Mentor: the shoulder leads, the elbow and wrist follow).
  // (Walking, a gentle swing from the shoulder whatever the kit's run pumps: a stroll, not a march. Kyle 2026-12-06.)
  const [pr0, pl0] = style?.pump ?? [0.08, 0.28], pr = running ? pr0 : Math.min(pr0, WALK_SWING), pl = running ? pl0 : Math.min(pl0, WALK_SWING);
  const drive = k * (0.55 + 0.45 * s);
  // The lean comes from the ankles, not a bend at the waist: the whole body tips ahead of the feet (the feet a little
  // further behind the hips), the chest only a little more. Weight: the hips sink as each foot takes the load.
  const ankle = g.lean * k;
  return {
    ...arms,
    legF: zL - ankle * 0.55, legB: zR - ankle * 0.55, liftF: lL, liftB: lR,
    // (Moving, the stance narrows to a walker's track and the feet point where he goes.)
    wide: arms.wide * 0.5 * (1 - k), turn: 0,
    crouch: g.drop + bob, lean: ankle + 0.03 + arms.lean * 0.3, lunge: 0,
    // The hips turn a little with the leading leg; the shoulders stay nearly square (they counter, but barely).
    hips: 0.12 * swing * k, yaw: guard.yaw * 0.5 * (1 - s) + (arms.yaw - guard.yaw) - 0.06 * swing * k,
    // The hips dip on the landing leg's side, the shoulders the other way (apply() tilts the chest against it).
    roll: -(g.sway ?? 0.07) * k * Math.cos(2 * Math.PI * (p - g.down / 4)),
    rx: arms.rx - pr * drive * swing, rf: arms.rf + 0.4 * pr * drive * Math.max(0, -late),
    lx: arms.lx + pl * drive * swing, lf: arms.lf + 0.4 * pl * drive * Math.max(0, late),
  };
}
