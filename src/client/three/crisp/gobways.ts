/**
 * How each sort of crisp goblin stands, runs, strikes and reels, on the one set of moves (gobmoves.ts): a line a sort. The
 * knife's is the plain one. A blow is timed by the room's own numbers and says '' for one it has no pose for (gobread.ts).
 */
import type { Enemy, EnemyAttack } from '../../../sim/types';
import { VARIANTS } from '../../../shared/tuning';
import type { GobSort } from './gobarms';
import type { Bowed } from './gobbow';
import { BOARD_COWER, BOARD_EASE, BOARD_GLARE, BOARD_HURT, BOARD_STAND, CHOPS, GUARD, HEAVE, STUCK, boardRun } from './boardkeys';
import { BOW_BACK, BOW_COWER, BOW_EASE, BOW_GLARE, BOW_HURT, BOW_STAND, BRINK, DRAW, FETCHED, LOOSE, NOCKED, bowRun } from './bowkeys';
import { BACK, COWER, GLARE, HURT, PROWL, SNARLS, STRIKE, THREAT } from './gobkeys';
import { MAUL_BACK, MAUL_COWER, MAUL_EASE, MAUL_GLARE, MAUL_HURT, MAUL_STAND, SWEEP, WOUND, maulRun } from './maulkeys';
import { COIL, LANDED, PIKE_BACK, PIKE_COWER, PIKE_EASE, PIKE_GLARE, PIKE_HURT, PIKE_STAND, THRUST, VAULT, pikeRun } from './pikekeys';
import type { Gait } from './gait';
import { clamp } from './kit';
import { copyP, keyed, mixInto, stepInto, type Key, type KP } from './pose';

export type Swing = Pick<EnemyAttack, 'windup' | 'active' | 'recover'> & { kind?: EnemyAttack['kind'] };
export interface Ways {
  /** Standing awake; and before it has seen anyone, if that is another pose. How restless (1 the knife's twitching). */
  stand: Key[]; ease?: KP; restless: number;
  hurt: KP; glare: KP; cower: KP;
  /** Laid over the run: `s` and `two` the stride's one and two swings, `back` going backwards. */
  run?: (p: KP, s: number, two: number, back: boolean) => void;
  /** Down on one hand now and then at a run. */
  scrambles?: boolean;
  /** Its walk and its run. */
  gait: [Gait, Gait];
  /** Has it a pose of its own for this blow? And that pose, `t` into it, from the one it began in. */
  has: (a: EnemyAttack) => boolean;
  blow: (out: KP, t: number, a: Swing, was: KP) => KP;
  /** Its blow leaves a trail: round behind an edge, or a streak behind a point. */
  cuts?: 'edge' | 'point';
}

/** The share of a wind-up spent getting into the threat, as gobthreat3d.ts. */
const SET = 0.3;
/** Into a threat, snapped to and then dead still. */
function into(out: KP, t: number, a: Swing, was: KP, threat: KP, set = SET): KP {
  const q = clamp(t / Math.max(0.01, a.windup * set));
  return q < 1 ? stepInto(out, was, threat, 1 - (1 - q) ** 3) : copyP(out, threat);
}
const after = (t: number, a: Swing) => clamp((t - a.windup - a.active) / Math.max(0.05, a.recover));

/** The knife, `t` into it, from the pose `was` it began in: snapped into the threat, held dead still, struck inside `active`. */
export function knifePose(out: KP, t: number, a: Swing, was: KP): KP {
  if (t < a.windup) return into(out, t, a, was, THREAT);
  if (t < a.windup + a.active) return keyed(out, STRIKE, (t - a.windup) / a.active);
  return keyed(out, BACK, after(t, a));
}

/** The shot: up and drawn in the first of the wind-up and held; hauled an inch further just before it goes; loosed as the room looses it. */
export function shotPose(out: KP, t: number, a: Swing, was: KP): KP {
  const last = Math.min(0.22, a.windup * 0.3), left = a.windup - t;
  if (left > last) return into(out, t, a, was, DRAW, 0.34);
  if (left > 0) return mixInto(out, DRAW, BRINK, clamp((1 - left / last) * 2.5));
  if (t < a.windup + a.active) return mixInto(out, BRINK, LOOSE, clamp((t - a.windup) / Math.min(0.04, a.active)));
  return keyed(out, BOW_BACK, after(t, a));
}
/** The archer's string and arrow in all it does: `key` the pose it is in (gobmoves.ts), `dt` since the last. */
export function string(b: Bowed, e: Enemy, key: string, back: boolean, dt: number): void {
  const a = key === 'blow' ? e.attack : null;
  let want = key === 'prowl' || key === 'cower' || (key === 'run' && back) ? 1 : 0;
  b.arrow = key !== 'ease', (b.shiver += dt);
  if (a) {
    const k = after(a.t, a), gone = a.t >= a.windup;
    (want = !gone || k >= NOCKED ? 1 : 0), (b.arrow = !gone || k >= FETCHED);
    if (gone && k < NOCKED) (b.nock = 0), (b.shiver = a.t - a.windup);
  }
  b.nock = want > b.nock ? Math.min(want, b.nock + dt / 0.09) : Math.max(want, b.nock - dt / 0.05);
}

/** The hatchet: the board heaved off its front as the room lowers it, the chop, and the board swung to again just as the room shuts it (VARIANTS.shield.after). */
export function chopPose(out: KP, t: number, a: Swing, was: KP): KP {
  if (t < a.windup) return into(out, t, a, was, HEAVE, 0.34);
  if (t < a.windup + a.active) return keyed(out, CHOPS, (t - a.windup) / a.active);
  const open = Math.min(VARIANTS.shield.after, a.recover * 0.9), u = t - a.windup - a.active, shut = 0.12;
  if (u < open - shut) return copyP(out, STUCK);
  return stepInto(out, STUCK, GUARD, 1 - (1 - clamp((u - open + shut) / shut)) ** 2);
}

/** The spear: dropped into the coil and level at you, then its whole length; or, leaping, over its head and down (the room carries it). */
export function pikePose(out: KP, t: number, a: Swing, was: KP): KP {
  const leap = a.kind === 'pounce';
  if (t < a.windup) return into(out, t, a, was, COIL);
  if (t < a.windup + a.active) return keyed(out, leap ? VAULT : THRUST, (t - a.windup) / a.active);
  return keyed(out, leap ? LANDED : PIKE_BACK, after(t, a));
}
/** The maul: wound right round behind it, then flat round its whole front. */
export function maulPose(out: KP, t: number, a: Swing, was: KP): KP {
  if (t < a.windup) return into(out, t, a, was, WOUND, 0.4);
  if (t < a.windup + a.active) return keyed(out, SWEEP, (t - a.windup) / a.active);
  return keyed(out, MAUL_BACK, after(t, a));
}

const stab = (a: EnemyAttack) => a.kind === 'stab' && a.arc > 40;
/** A creep, and a run, quick and low; a shuffle behind a board; a brute's long heavy tread. */
const CREEP: Gait = { stance: 0.62, reach: 0.42, lift: 0.1 }, SCURRY: Gait = { stance: 0.38, reach: 0.52, lift: 0.24 };
const SHUFFLE: Gait = { stance: 0.52, reach: 0.4, lift: 0.13 }, TREAD: Gait = { stance: 0.6, reach: 0.66, lift: 0.13 };
const KNIFE: Ways = { gait: [CREEP, SCURRY], stand: SNARLS, restless: 1, hurt: HURT, glare: GLARE, cower: COWER, scrambles: true, has: stab, blow: knifePose, cuts: 'edge' };
export const WAYS: Record<GobSort, Ways> = {
  '': KNIFE, looter: KNIFE, thief: KNIFE,
  bow: { gait: [CREEP, SCURRY], stand: BOW_STAND, ease: BOW_EASE, restless: 0.45, hurt: BOW_HURT, glare: BOW_GLARE, cower: BOW_COWER, run: bowRun, has: (a) => a.kind === 'shot' && !a.stone, blow: shotPose },
  shield: { gait: [CREEP, SHUFFLE], stand: BOARD_STAND, ease: BOARD_EASE, restless: 0.35, hurt: BOARD_HURT, glare: BOARD_GLARE, cower: BOARD_COWER, run: boardRun, has: stab, blow: chopPose, cuts: 'edge' },
  lunger: { gait: [CREEP, SCURRY], stand: PIKE_STAND, ease: PIKE_EASE, restless: 0.5, hurt: PIKE_HURT, glare: PIKE_GLARE, cower: PIKE_COWER, run: pikeRun, has: (a) => a.kind === 'stab' || a.kind === 'pounce', blow: pikePose, cuts: 'point' },
  heavy: { gait: [TREAD, TREAD], stand: MAUL_STAND, ease: MAUL_EASE, restless: 0.25, hurt: MAUL_HURT, glare: MAUL_GLARE, cower: MAUL_COWER, run: maulRun, has: (a) => a.kind === 'cleave', blow: maulPose, cuts: 'edge' },
};
/** What a goblin flung by a blow holds its left hand's gear like (gobmoves.ts recoil): the rest of it is the same for all. */
export const FLUNG: Partial<Record<GobSort, KP>> = { bow: { ...PROWL, sh: [0.5, 0.8, 0.1] }, shield: { ...PROWL, sh: [0.75, 0.3, 0.6] } };
