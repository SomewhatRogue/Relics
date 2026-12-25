/**
 * What every sort's ways are made of (gobways.ts, gobodd.ts): how one is written down, the knife goblin's blow, which is most of theirs
 * too, and the paces they go at. A blow is timed by the room's own numbers.
 */
import type { Enemy, EnemyAttack } from '../../../sim/types';
import type { Gait } from './gait';
import { BACK, STRIKE, THREAT } from './gobkeys';
import { clamp } from './kit';
import { copyP, keyed, stepInto, type Key, type KP } from './pose';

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
  /** Something else it does on its feet, that is no blow: its name, or ''. */
  own?: (out: KP, e: Enemy, t: number) => string;
  /** Its blow leaves a trail: round behind an edge, or a streak behind a point. */
  cuts?: 'edge' | 'point';
}

/** The share of a wind-up spent getting into the threat, as gobthreat3d.ts. */
const SET = 0.3;
/** Into a threat, snapped to and then dead still. */
export function into(out: KP, t: number, a: Swing, was: KP, threat: KP, set = SET): KP {
  const q = clamp(t / Math.max(0.01, a.windup * set));
  return q < 1 ? stepInto(out, was, threat, 1 - (1 - q) ** 3) : copyP(out, threat);
}
export const after = (t: number, a: Swing) => clamp((t - a.windup - a.active) / Math.max(0.05, a.recover));

/** The knife, `t` into it, from the pose `was` it began in: snapped into the threat, held dead still, struck inside `active`. */
export function knifePose(out: KP, t: number, a: Swing, was: KP): KP {
  if (t < a.windup) return into(out, t, a, was, THREAT);
  if (t < a.windup + a.active) return keyed(out, STRIKE, (t - a.windup) / a.active);
  return keyed(out, BACK, after(t, a));
}

export const stab = (a: EnemyAttack) => a.kind === 'stab' && a.arc > 40;
/** A creep, and a run, quick and low; a shuffle behind a board; a brute's long heavy tread. */
export const CREEP: Gait = { stance: 0.62, reach: 0.42, lift: 0.1 }, SCURRY: Gait = { stance: 0.38, reach: 0.52, lift: 0.24 };
export const SHUFFLE: Gait = { stance: 0.52, reach: 0.4, lift: 0.13 }, TREAD: Gait = { stance: 0.6, reach: 0.66, lift: 0.13 };
