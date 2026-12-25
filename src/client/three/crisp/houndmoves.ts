/**
 * What the crisp hound does, chosen as today's figure chooses (houndpose3dr1.ts) from what the room says of it: lying across her, the
 * bolt, the lunge and the bite, the hold, the run in; then its play with its Ranger (idlehound.ts), stood guard over one who is down;
 * then its own pace and idles (houndidle.ts). It keeps only what the room does not say: what it last showed, to come out of it smoothly.
 */
import type { Hound } from '../../../sim/types';
import type { HoundDo } from '../houndpose3dr1';
import type { HoundWalk } from './houndgait';
import { BELLY, BOW, GUARD_H, HOLD, LEAP, LIE, LUNGE, NUDGE, REST, SCRATCH, SIT, SNAP, SNIFF, STAND, YELP, copyH, mixH, newHound, type HP } from './houndkeys';
import { clamp, smooth } from './kit';
import { held20 } from './rangeridle';

/** How long one thing gives way to the next (s): quick in a fight, slower lying down and getting up. */
const QUICK = 0.08, EASY = 0.16, SLOW = 0.34;
const SLOWS = new Set(['lie', 'rest', 'sit', 'belly', 'scratch']);

export class HoundMoves {
  readonly shown = newHound();
  private readonly was = newHound();
  private readonly to = newHound();
  private key = '';
  private at = -9;
  private span = QUICK;

  /** Its pose now. `fallen`: its Ranger is down (the way to her, against the way it stands), or null. */
  pose(d: Hound, walk: HoundWalk, now: number, o: HoundDo, rest: { tail: number }, fallen: number | null): HP {
    const key = this.choose(this.to, d, walk, now, o, rest, fallen);
    if (key !== this.key) {
      const slow = SLOWS.has(key) || SLOWS.has(this.key);
      copyH(this.was, this.shown), (this.at = this.key ? now : -9), (this.span = slow && d.state === 'heel' ? SLOW : d.state === 'heel' ? EASY : QUICK), (this.key = key);
    }
    const k = clamp((now - this.at) / this.span);
    return k >= 1 ? copyH(this.shown, this.to) : mixH(this.shown, this.was, this.to, smooth(k));
  }

  private choose(p: HP, d: Hound, walk: HoundWalk, now: number, o: HoundDo, rest: { tail: number }, fallen: number | null): string {
    const m = o.mood, t = held20(now), wag = m?.wag ? 0.75 * Math.sin(t * 17) : 0, idle = m ? null : o.idle;
    const tail = (): void => {
      if (m?.wag === false) p.tail[0] -= 0.35;
      if (m?.happy || m?.wag) p.tail[0] += 0.7;
      (p.tail[0] += rest.tail), (p.tail[2] += wag || 0.1 * Math.sin(t * 2.4));
    };
    if (d.down) return copyH(p, idle ? LIE : REST), breathe(p, t), 'lie';
    if (m?.belly) {
      copyH(p, BELLY);
      for (const [i, f] of [p.fl, p.fr, p.hl, p.hr].entries()) (f[2] += 0.06 * Math.sin(t * 7 + i)), (f[1] += 0.03 * Math.sin(t * 9 + i * 2));
      return (p.tail[2] = 0.6 * Math.sin(t * 14)), 'belly';
    }
    if (d.state === 'fled') {
      if (d.t < 0.16) return copyH(p, YELP), 'yelp';
      return walk.pose(p, true), (p.tail[0] = -0.55), (p.tail[1] = -0.3), (p.jaw[1] = 1), (p.neck[0] = 0.22), (p.at[0] -= 0.03), 'bolt';
    }
    if (d.state === 'bite') {
      if (d.pin) return copyH(p, HOLD), (p.head[2] = 0.45 * Math.sin(now * 24)), (p.neck[1] = 0.22 * Math.sin(now * 24 + 0.6)), (p.at[1] += 0.025 * Math.sin(now * 13)), 'hold';
      // (In on it, the jaws shut on the bite, and a wrench of the head before it lets go.)
      const w = clamp((d.t - 0.1) / 0.3);
      d.t < 0.08 ? copyH(p, LUNGE) : mixH(p, LUNGE, SNAP, smooth(clamp((d.t - 0.08) / 0.05)));
      return (p.head[2] = 0.5 * Math.sin(now * 26) * (1 - w)), (p.neck[1] = 0.25 * Math.sin(now * 26 + 0.7) * (1 - w)), 'bite';
    }
    if (d.state === 'run') return walk.pose(p, true), 'run';
    if (m?.sit) return copyH(p, SIT), breathe(p, t), tail(), 'sit';
    if (m?.bow) return copyH(p, BOW), tail(), 'bow';
    if (m?.headDown) return copyH(p, SNIFF), (p.neck[1] = 0.3 * Math.sin(t * 3)), tail(), 'sniff';
    if ((m?.lift ?? 0) >= 3) return copyH(p, LEAP), 'leap';
    if (m?.moving ?? d.moving) return walk.pose(p), (p.tail[0] += rest.tail * 0.5), (p.tail[2] += wag), 'go';
    if (fallen !== null) {
      // Over her: a long look round with its teeth showing, then down to push at her with its nose.
      const c = t % 5.2, down = smooth(clamp(Math.min(c - 3.4, 5.1 - c) / 0.3)), a = clamp(fallen, -0.9, 0.9);
      copyH(p, GUARD_H), (p.neck[1] = 0.45 * Math.sin(t * 1.3)), (p.head[1] = 0.7 * Math.sin(t * 1.3)), (p.jaw[0] += 0.06 * Math.sin(t * 23));
      if (down > 0) mixH(p, p, NUDGE, down), (p.neck[1] = p.neck[1] * (1 - down) + a * 0.7 * down), (p.head[1] = p.head[1] * (1 - down) + a * down), (p.at[1] += 0.03 * Math.sin(t * 8) * down);
      return 'guard';
    }
    switch (idle?.id) {
      case 'sniff': return copyH(p, SNIFF), (p.neck[1] = 0.34 * Math.sin(t * 2.6)), (p.head[1] = 0.3 * Math.sin(t * 2.6)), (p.head[0] += 0.04 * Math.sin(t * 19)), tail(), 'sniff';
      case 'lie': return idle.t > 1.2 && Math.floor(idle.t / 3) % 3 !== 2 ? (copyH(p, REST), breathe(p, t), 'rest') : (copyH(p, LIE), breathe(p, t), (p.head[1] = 0.4 * Math.sin(t * 0.8)), 'lie');
      case 'scratch':
        copyH(p, SCRATCH);
        if (idle.t > 0.3 && idle.t < 1.5) (p.hl[1] += 0.05 * Math.sin(t * 34)), (p.hl[2] += 0.05 * Math.cos(t * 34)), (p.head[2] += 0.05 * Math.sin(t * 34));
        return 'scratch';
      case 'shake': {
        const k = clamp(1 - idle.t / 1.2), w = Math.sin(now * 40) * k;
        copyH(p, STAND), (p.turn[2] = w * 0.16), (p.bend[2] = -w * 0.4), (p.head[2] = -w * 0.7), (p.neck[0] -= 0.2 * k), (p.jaw[1] = 0.5 + w * 0.5), (p.tail[2] = -w);
        return 'shake';
      }
    }
    copyH(p, STAND), breathe(p, t), tail();
    (p.head[1] = 0.5 * Math.sin(t * 0.7)), (p.neck[1] = 0.25 * Math.sin(t * 0.7)), (p.head[0] += 0.05 * Math.sin(t * 0.45)), (p.jaw[1] += 0.6 * Math.max(0, Math.sin(t * 1.3 + 1) - 0.8) * 5);
    return m?.happy ? 'happy' : 'stand';
  }
}
/** Panting: the ribs and the jaw. */
function breathe(p: HP, t: number): void { (p.at[0] += 0.006 * Math.sin(t * 5)), (p.bend[0] += 0.012 * Math.sin(t * 5)), (p.jaw[0] += 0.06 + 0.06 * Math.sin(t * 10)); }
