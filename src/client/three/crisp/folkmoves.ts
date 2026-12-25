/** What a townsperson is doing this moment, as a pose (`folkPose`): their work, their round, or standing about, and turning to whoever comes up to them. What the map says of them (shared/arena.ts Npc) is all it goes by. */
import type { Npc } from '../../../shared/arena';
import { stopAt, stopX } from '../../folkwork';
import { creeps, dead, hangs, kneels, led, plays, sits, thanks, walks, whets } from './folkacts';
import type { Person } from './folkcuts';
import { BUILDS } from './folkkit';
import { REST, STANDS, alive, carried, spell, stooped, type Stand } from './folkkeys';
import { WORK, type Do } from './folkwork';
import type { Walker } from './gait';
import { clamp } from './kit';
import { copyP, type KP } from './pose';

/** How the freed are, over what they are doing (survivor3d.ts says when). */
export interface Freed { led: boolean; /** Thanking you, 0 to 1. */ thanks: number; /** How far over, dead. */ fallen: number }
export interface Moment {
  n: Npc; who: Person; now: number; seed: number; x: number;
  /** On their round now; the way they go; stood at a stop of it. */ walking: boolean; fx: number; walk: Walker;
  /** Which way the one they would talk to is from where they face (radians), and how much they are minding them (0 to 1). */ to: number; mind: number;
  freed?: Freed; tools: Do['tools'];
}
const put = (p: KP, o: Partial<KP>): void => { for (const k of Object.keys(o) as (keyof KP)[]) for (let i = 0; i < o[k]!.length; i++) p[k][i] = o[k]![i]; };
const HANDS = ['hR', 'wR', 'eR', 'hL', 'sh', 'eL'] as const;
const act: Do = { t: 0, stop: -1, walking: false, out: false, tools: new Set(), lift: 0 };
/** Work done stood in one place, that a talker does not turn a person from. */
const FIXED = new Set<Npc['work']>(['well', 'whet', 'ladder', 'smith', 'chop', 'wash', 'sweep', 'shovel', 'haul', 'cart', 'warm', 'bury', 'dig', 'hoop']);
export const atWork = (n: Npc, who: Person): boolean => !!n.pose || !!n.kneel || FIXED.has(n.work) || !!(STANDS[who.stand] as Stand).fixed;

/** The pose into `p`; what kind it is (a change of kind is blended), and how high the pail hangs is left in `lift`. */
export function folkPose(p: KP, m: Moment): { key: string; lift: number } {
  const { n, who, walking, walk, tools } = m, t = m.now + (m.seed % 1000) * 0.77, seed = m.seed % 97, w = BUILDS[who.build], stand: Stand = STANDS[who.stand], out = { key: 'stand', lift: 0 };
  copyP(p, REST), tools.clear();
  if (n.pose) return n.pose === 'headless' ? hangs(p) : (dead(p, m.seed % 1013), tools.add('pool')), n.pose === 'corpse' || tools.add('stump'), (out.key = n.pose), out;
  if (m.freed && m.freed.fallen > 0) return dead(p, m.seed % 1013, m.freed.fallen), (out.key = 'dead'), out;
  if (n.kneel) return kneels(p, t), (out.key = 'kneel'), out;

  if (walking) walks(p, walk, who.gait ?? 'stroll');
  const job = n.look === 'bard' && !walking ? plays : n.work === 'whet' ? whets : n.work === 'ladder' ? sits : n.work ? WORK[n.work] : undefined;
  if (job) {
    // (A gravedigger digs at the end of his round, and has the dead with him on the way there.)
    const grave = n.work === 'bury' || n.work === 'dig', digs = grave && m.x < Math.min(n.x, ...(n.path ?? []).map((q) => q[0])) + 0.75, legs = n.path ?? [], first = stopX(n, 0), next = stopX(n, 1), line = n.work === 'wash' ? stopX(n, 2) : 0;
    act.t = t, act.walking = walking && !digs, act.tools = tools, act.lift = 0, act.stop = legs.length ? stopAt(n, m.x) : 0;
    act.out = grave ? n.work === 'bury' && m.fx < 0 : n.work === 'wash' ? !(Math.sign(m.fx) === Math.sign(line - next) && (m.x - next) * Math.sign(line - next) > -0.3) : Math.sign(m.fx) === Math.sign(next - first);
    job(p, act), (out.lift = act.lift), (out.key = 'work' + act.stop + act.walking + (digs ? 'd' : ''));
    // (Glances up at whoever has come, and goes on.)
    if (!walking) (p.hd[1] += clamp(m.to, -1, 1) * 0.55 * m.mind * (0.5 + 0.5 * spell(t, 5, 3))), (p.hd[0] -= 0.16 * m.mind);
    if (n.work !== 'whet' && n.work !== 'ladder') stooped(p, w.stoop * 0.6);
    return out;
  }
  if (walking) {
    // What they had in their hands they still have.
    const how: Pick<Stand, 'out' | 'p'> | null = stand.walks ?? (stand.out ? stand : null);
    out.key = 'walk';
    for (const o of how?.out ?? []) tools.add(o);
    for (const k of HANDS) if (how?.p[k]) put(p, { [k]: how.p[k] });
    stooped(p, w.stoop);
    if (n.sneak) creeps(p);
  } else {
    put(p, stand.p);
    for (const o of stand.out ?? []) tools.add(o);
    // Talked to: the head comes up and round first, and the free hand has something to say.
    const k = m.mind;
    stand.busy?.(p, t);
    alive(p, t, seed, 1 - k * 0.75);
    (p.hd[1] += clamp(m.to, -1.1, 1.1) * k), (p.ch[1] += clamp(m.to, -0.7, 0.7) * 0.3 * k);
    if (k > 0.02) (p.hd[0] += (0.05 * Math.sin(t * 4.3) * spell(t, 2.6, 1.7) - p.hd[0] * 0.6) * k);
    stooped(p, w.stoop);
    if (n.sneak) creeps(p);
    if (stand.held) carried(p);
  }
  if (m.freed?.led) led(p), (out.key += 'led');
  if (m.freed && m.freed.thanks > 0) thanks(p, t, m.freed.thanks);
  return out;
}
