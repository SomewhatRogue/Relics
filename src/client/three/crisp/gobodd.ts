/**
 * How the goblins that do more than cut you go about it (gobways.ts has the rest): what they cast or throw, how they carry what they
 * carry at a run, the drummer's beat, the horn blower's call. Their poses are oddkeys.ts, their gear gobnet, gobfire, gobhex and so on.
 */
import type { Enemy, EnemyAttack } from '../../../sim/types';
import { DRUMMER } from '../../../shared/tuning';
import type { GobSort } from './gobarms';
import type { Odd } from './gobheld';
import { BACK } from './gobkeys';
import { CREEP, SHUFFLE, TREAD, after, into, knifePose, stab, type Swing, type Ways } from './gobstrike';
import { clamp } from './kit';
import { BLOWING, CLEAVE_READY, CLEAVE_STAND, DRUM_L, DRUM_R, DRUM_READY, DRUM_STAND, HEX_DOWN, HEX_READY, HEX_STAND, HEX_UP, NET_FLUNG, NET_READY, NET_STAND, NET_WHIRL, OIL_BACK, OIL_GONE, OIL_READY, OIL_STAND, PICK_READY, PICK_STAND, TORCH_DOWN, TORCH_READY, TORCH_STAND, TORCH_UP, beaten } from './oddkeys';
import { copyP, keyed, mixInto, type KP } from './pose';

/** A thing cast: swung up into `up` and held, let go to `gone` as the room lets it go, and back to standing with another in its hand (gobheld.ts `empty`). `whirl`: round and round over its head till then. */
const cast = (up: KP, gone: KP, back: KP, whirl = 0) => (out: KP, t: number, a: Swing, was: KP): KP => {
  if (t < a.windup) {
    into(out, t, a, was, up, 0.4);
    if (whirl) { const w = t * 17, k = clamp(t / (a.windup * 0.4)) * whirl; (out.hL[0] += Math.cos(w) * k), (out.hL[2] += Math.sin(w) * k), (out.sh[0] = Math.cos(w) * 0.95), (out.sh[1] = 0.12), (out.sh[2] = Math.sin(w) * 0.95); }
    return out;
  }
  if (t < a.windup + a.active) return mixInto(out, up, gone, clamp((t - a.windup) / Math.min(0.09, a.active)));
  return keyed(out, [[0, gone], [0.35, gone], [1, back, 1.6]], after(t, a));
};
/** Its own arms over the run, whatever sort it is: kept as they are when it stands, a little up and down. */
const carried = (r: KP) => (p: KP, s: number, two: number): void => {
  for (const k of ['hR', 'hL'] as const) (p[k][0] = r[k][0]), (p[k][1] = r[k][1] - 0.04 + two * 0.03), (p[k][2] = r[k][2] + 0.04 + (k === 'hR' ? -s : s) * 0.05);
  for (const k of ['wR', 'sh', 'eR', 'eL'] as const) for (const i of [0, 1, 2]) p[k][i] = r[k][i];
  (p.sh[2] += s * 0.15), (p.ch[0] *= 0.85);
};
/** Beating it: a stroke to each half of the room's beat, left and right, the stick up again between. */
const drumming = (out: KP, e: Enemy, t: number): string => {
  if (!e.drumming) return '';
  const b = (t + e.id * 0.13) / DRUMMER.beat, k = b % 1, hit = b % 2 < 1 ? DRUM_R : DRUM_L, last = b % 2 < 1 ? DRUM_L : DRUM_R;
  return k < 0.25 ? mixInto(out, last, hit, (k / 0.25) ** 2) : mixInto(out, hit, DRUM_READY, clamp((k - 0.4) / 1.6)), 'drum';
};
const blowing = (out: KP, e: Enemy, t: number): string => (e.call ? (copyP(out, BLOWING), (out.ch[0] -= 0.05 * Math.sin(t * 20)), 'call') : '');

/** What its odd gear is at this frame (gobheld.ts): the horn to its lips while it calls, what it threw gone from its hand till it has reached for another. */
export function odd(o: Odd, e: Enemy, key: string, now: number, dt: number, pace: number): void {
  const a = key === 'blow' ? e.attack : null, up = key === 'call' ? 1 : 0;
  (o.clock = now), (o.pace += (pace - o.pace) * (1 - Math.exp(-dt / 0.15)));
  o.horn = up > o.horn ? Math.min(1, o.horn + dt / 0.16) : Math.max(0, o.horn - dt / 0.25);
  o.empty = !!a && (a.kind === 'net' || a.kind === 'lob') && a.t >= a.windup && after(a.t, a) < 0.6;
}

/** One that throws or casts one kind of blow (`casts`) and cuts with the rest, back to `ready`. */
const by = (casts: Partial<Record<EnemyAttack['kind'], Ways['blow']>>, ready: KP): Ways['blow'] => (out, t, a, was) => {
  const c = a.kind && casts[a.kind];
  return c ? c(out, t, a, was) : t < a.windup + a.active ? knifePose(out, t, a, was) : keyed(out, [[0, BACK[0][1]], [0.25, BACK[0][1]], [1, ready, 1.6]], after(t, a));
};
/** The three a sort has when it is hit or cowed, holding what it holds as `r` holds it. */
const like = (r: KP): Pick<Ways, 'hurt' | 'glare' | 'cower'> => { const [hurt, glare, cower] = beaten({ wR: r.wR, sh: r.sh, hR: [r.hR[0], r.hR[1] - 0.12, r.hR[2]] }); return { hurt, glare, cower }; };
type Base = Record<'' | 'lunger' | 'shield' | 'heavy', Ways>;
/** By sort, over the first ones' (`w`, gobways.ts). */
export const oddWays = (w: Base) => ({
  runner: w.lunger, rank: w.shield, stoker: w.heavy, ironhide: { ...w.heavy, gait: [CREEP, TREAD], restless: 0.3 },
  butcher: { ...w.heavy, ...like(CLEAVE_READY), stand: CLEAVE_STAND, ease: undefined, restless: 0.3, run: carried(CLEAVE_READY) },
  blower: { ...w[''], own: blowing },
  netter: { ...w[''], ...like(NET_READY), stand: NET_STAND, restless: 0.6, scrambles: false, run: carried(NET_READY), has: (a: EnemyAttack) => stab(a) || a.kind === 'net', blow: by({ net: cast(NET_WHIRL, NET_FLUNG, NET_READY, 0.16) }, NET_READY), cuts: 'edge' },
  torch: { ...w[''], ...like(TORCH_READY), stand: TORCH_STAND, restless: 0.6, scrambles: false, run: carried(TORCH_READY), has: (a: EnemyAttack) => stab(a) || a.kind === 'torch', blow: by({ torch: cast(TORCH_UP, TORCH_DOWN, TORCH_READY) }, TORCH_READY), cuts: undefined },
  hexer: { ...w[''], ...like(HEX_READY), stand: HEX_STAND, restless: 0.4, scrambles: false, run: carried(HEX_READY), has: (a: EnemyAttack) => a.kind === 'hex', blow: cast(HEX_UP, HEX_DOWN, HEX_READY), cuts: undefined },
  drummer: { ...w[''], ...like(DRUM_READY), stand: DRUM_STAND, restless: 0.3, scrambles: false, run: carried(DRUM_READY), own: drumming, gait: [CREEP, SHUFFLE] },
  banner: { ...w[''], scrambles: false, restless: 0.5 },
  oiler: { ...w[''], ...like(OIL_READY), stand: OIL_STAND, restless: 0.4, scrambles: false, run: carried(OIL_READY), has: (a: EnemyAttack) => a.kind === 'lob', blow: cast(OIL_BACK, OIL_GONE, OIL_READY), cuts: undefined, gait: [CREEP, SHUFFLE] },
  sapper: { ...w[''], ...like(PICK_READY), stand: PICK_STAND, restless: 0.6, run: carried(PICK_READY) },
}) satisfies Partial<Record<GobSort, Ways>>;
