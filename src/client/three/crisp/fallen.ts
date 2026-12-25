/**
 * A crisp hero down (docs/design/crisp-figures.md): his knees go, he is over on his side, he lies there breathing with a hand going up
 * for help while a friend can still get him up, he is pulled half up as they do, and he gets to his feet from wherever he had got to. Out
 * for good, nothing of him moves. One set of timings for all five; each brings his own key poses (`Fall`). Also who is helping whom,
 * noted once a frame from the room's heroes: the room decides it (sim/party.ts, sim/raise.ts), this only says how it looks.
 */
import { PARTY, RAISE } from '../../../shared/tuning';
import type { Hero } from '../../../sim/types';
import { turned } from './clericgait';
import { clamp, lerp, smooth } from './kit';
import { copyP, mixInto, newPose, stepInto, type KP } from './pose';
import { held20 } from './rangeridle';

/** A hero's keys for it: his knees gone, lying, the hand up for help (over `lie`), sat up by a friend, and on one knee. */
export interface Fall { knees: KP; lie: KP; ask: KP; sat: KP; kneel: KP }

/** Help for one who is down: the way to the friend (radians, as a hero faces) and how far they have got him up (0 to 1). */
interface Help { way: number; up: number }
/** On the friend: the way to the one who is down, and the same share. */
let helped = new WeakMap<Hero, Help>(), helping = new WeakMap<Hero, Help>();
export const helpingOf = (h: Hero): Help | null => helping.get(h) ?? null;
/** Look the room's heroes over once, before they are posed (`t` the room's clock). */
export function noteFallen(all: readonly Hero[], t: number): void {
  (helped = new WeakMap()), (helping = new WeakMap());
  for (const o of all) {
    if (o.act !== 'down') continue;
    const rite = !!o.out && !!o.riseBy, id = rite ? o.riseBy : o.out ? undefined : o.raiser, by = id ? all.find((h) => h.id === id) : undefined;
    if (!by) continue;
    const up = clamp(rite ? (t - (o.riseAt ?? t)) / RAISE.time : (o.pickT ?? 0) / PARTY.pickUp);
    helped.set(o, { way: Math.atan2(by.x - o.x, by.y - o.y), up });
    // (A Cleric's rite has a pose of its own: clericmoves.ts `raise`.)
    if (!rite) helping.set(by, { way: Math.atan2(o.x - by.x, o.y - by.y), up });
  }
}

/** Down on his knees until this, over by that, and settled (s); how often the hand goes up, and how long getting up takes. */
const KNEES = 0.16, OVER = 0.42, REST = 0.58, FIRST = 0.75, EVERY = 3.4, KNEEL = 0.26, STAND = 0.34;
/** How far up the hand is, `t` seconds after he went down: up quickly, held shaking, let sink; and again. */
export function asking(t: number): number {
  const c = ((t - FIRST) % EVERY) / EVERY;
  return t < FIRST ? 0 : c < 0.16 ? smooth(c / 0.16) : c < 0.58 ? 1 : c < 0.8 ? 1 - smooth((c - 0.58) / 0.22) : 0;
}
/** Lying as he is, he falls across the picture whichever way he faced, so all the length of him shows: the way to turn him, from the way he faces. */
export function across(face: number): number {
  const off = Math.atan2(Math.sin(face), Math.cos(face)), to = Math.abs(off) > Math.PI / 2 ? Math.PI : 0, by = Math.atan2(Math.sin(off - to), Math.cos(off - to));
  return to + clamp(by, -0.3, 0.3);
}

export class Fallen {
  /** How he lay when he was last down, and when that was. */
  private readonly from = newPose();
  private at = -9;
  /** On his knees, as low as he sank before he went over. */
  private readonly sunk = newPose();
  constructor(private readonly f: Fall) { copyP(this.sunk, f.knees); }

  /** Down: into `out`. `yaw`: the way he lies (across, above). */
  down(out: KP, h: Hero, now: number, yaw = across(Math.atan2(h.fx, h.fy))): void {
    const f = this.f, t = h.actT, help = helped.get(h), j = held20(now), open = !h.out && !!h.bleeding;
    if (t < KNEES) {
      // (Sagging on them: a killing blow slows the room for a moment, and this is the part of the fall it holds.)
      const k = t / KNEES;
      copyP(out, f.knees), (out.pel[1] -= 0.05 * k), (out.hR[1] -= 0.07 * k), (out.hL[1] -= 0.07 * k), (out.ch[0] += 0.14 * k), (out.ch[2] += 0.1 * k), (out.hd[0] += 0.18 * k);
      copyP(this.sunk, out);
    } else mixInto(out, this.sunk, f.lie, clamp((t - KNEES) / (OVER - KNEES)) ** 1.8);
    if (t > OVER && t < REST) out.pel[1] += 0.03 * Math.sin((Math.PI * (t - OVER)) / (REST - OVER));
    if (t > OVER) {
      const k = help ? (h.out ? 0 : 1) : open ? asking(t) : 0;
      if (k > 0) mixInto(out, out, f.ask, k), (out.hL[0] += Math.sin(j * 5.3) * 0.035 * k), (out.hL[1] += Math.sin(j * 7.1) * 0.02 * k);
      // Breathing: slow, from the ribs.
      if (!h.out) { const b = Math.sin(j * 2.1); (out.ch[2] -= 0.035 * b), (out.ch[1] += 0.05 * b), (out.hd[2] -= 0.02 * b); }
      if (help) h.out ? this.lit(out, help.up) : this.pulled(out, help, yaw);
    }
    copyP(this.from, out), (this.at = now);
  }
  /** A friend has him by the hand: sat up by degrees, the arm drawn out toward them. */
  private pulled(out: KP, by: Help, yaw: number): void {
    const k = smooth(clamp(by.up)), a = by.way - yaw;
    mixInto(out, out, this.f.sat, k);
    const x = lerp(-0.34, 0.12, k), z = 0.02;
    (out.hL[0] = lerp(out.hL[0], x + Math.sin(a) * 0.46, 0.8)), (out.hL[1] = lerp(out.hL[1], lerp(0.74, 0.98, k), 0.8)), (out.hL[2] = lerp(out.hL[2], z + Math.cos(a) * 0.46, 0.8));
    out.hd[1] += clamp(Math.atan2(Math.sin(a), Math.cos(a)), -0.7, 0.7) * k;
  }
  /** The light going into one who was out: he is drawn up off the ground by the breast, his arms left hanging. */
  private lit(out: KP, k: number): void {
    const up = smooth(clamp(k * 1.15 - 0.15));
    for (const p of [out.pel, out.hR, out.hL, out.fL, out.fR]) p[1] += 0.34 * up;
    (out.hR[1] -= 0.16 * up), (out.hL[1] -= 0.16 * up), (out.fL[1] -= 0.14 * up), (out.fR[1] -= 0.18 * up), (out.hd[2] += 0.3 * up);
  }

  /** On his feet again as far as the room goes: true while he is still getting there, from how he lay to `easy` by way of one knee. (Walked off, he has done with it sooner.) */
  rise(out: KP, h: Hero, now: number, easy: KP): boolean {
    const t = now - this.at;
    if (t >= KNEEL + STAND || (h.moving && t > 0.2)) return false;
    t < KNEEL ? mixInto(out, this.from, this.f.kneel, smooth(t / KNEEL)) : stepInto(out, this.f.kneel, easy, smooth((t - KNEEL) / STAND));
    return true;
  }
  /** How long since he got up (s). */
  since = (now: number): number => now - this.at;
}

/** By a friend who is down: on one knee, turned to them, his left arm down to theirs and leaning back as they come up. `at`: his kneeling pose. */
export function helpPose(out: KP, at: KP, h: Hero, now: number): boolean {
  const o = helping.get(h);
  if (!o || h.act !== 'idle' || h.moving || h.blocking) return false;
  const k = smooth(clamp(o.up)), a = o.way - Math.atan2(h.fx, h.fy), j = held20(now);
  copyP(out, at);
  Object.assign(out, { pel: [at.pel[0], at.pel[1] - 0.02, at.pel[2] - 0.08 * k], hL: [0.12, lerp(0.42, 0.9, k) + 0.01 * Math.sin(j * 9), lerp(0.62, 0.56, k)], eL: [0.9, 0.1, -0.2] });
  (out.ch[0] = lerp(0.72, 0.2, k)), (out.ch[1] = lerp(-0.35, -0.1, k)), (out.hd[0] = 0.25);
  return turned(out, Math.atan2(Math.sin(a), Math.cos(a))), true;
}
