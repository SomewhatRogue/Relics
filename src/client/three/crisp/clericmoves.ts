/**
 * What the crisp Cleric does, from what the room says he is doing: which key poses (clerickeys.ts, clericblows.ts, clericskills.ts), how far
 * through them by the room's own numbers (`actT` against the wind-up, the hold and the recovery), and what is in his hands
 * (crispcleric.ts ClericGear). It keeps only what the room does not say: since when he has stood, fought or fallen, and when a blow
 * last landed on the light he holds up. What it has no pose for is today's figure read, as the Warrior's is (`pose` says '').
 */
import { CHAIN, CHARGE, LIGHT, SANCTUARY, WEAPONS } from '../../../shared/tuning';
import { chargeFull } from '../../../sim/hero';
import type { Hero } from '../../../sim/types';
import { kneelOf } from '../../kneel';
import type { ClericKit } from './clericarms';
import { BLOWS_C, LET_GO, SMITE, TURN, WHIRL } from './clericblows';
import { clericFidget, clericRun, turned } from './clericgait';
import { AWAY_C, BORNE, CAUGHT, EASY_C, FALLEN_C, KNEEL_C, KNEES_C, LIGHT_UP, LOW_C, OVER, READY_C, STRUCK_C, WINCE_C } from './clerickeys';
import { rites } from './clericskills';
import type { ClericGear } from './crispcleric';
import { feet } from './gait';
import { clamp, smooth } from './kit';
import { rollPose, type Now } from './knightmoves';
import { castPose, goPose, holdPose, swingPose } from './mageblend';
import { copyP, keyed, mixInto, newPose, stepInto, type KP } from './pose';
import { under, type Clock } from './rangerblend';
import { breathe, held20 } from './rangeridle';

/** How long after a blow he stands ready; how long a blow on the light shows (s); how fast what is on the chain goes round overhead. */
const READY = 2.5, SHOOK = 0.34, ROUND = 14, TAU = Math.PI * 2;
export class ClericMoves {
  private act = '';
  private fought = -9; private rose = -9; private landed = -9; private stood = -9; private shook = -9; private knelt = -9; private gearAt = -9;
  /** The faith he had: a sudden drop while he guards is a blow borne on the light (the room says no more of it). */
  private faith = 0;
  private readonly tmp = newPose();
  constructor(readonly kit: ClericKit, private readonly gear: ClericGear) {}
  private get ready(): KP { return READY_C[this.kit]; }

  /** He strikes: the pose starts from what was showing, with no crossing over. */
  strikes = (h: Hero): boolean => h.act === 'attack';
  /** Fighting, he is turned just where the room has him, not to the nearest of sixteen points. */
  aims = (h: Hero): boolean => h.act === 'charge' || h.act === 'attack' || h.act === 'throw';
  /** A blow of the combo. */
  swing(out: KP, h: Hero, s: Clock, was: KP): void {
    const all = BLOWS_C[this.kit];
    swingPose(out, all[Math.min(h.combo, all.length - 1)], h.actT, s, was, this.ready, h.slide ? 0.7 : 0.4);
    if (h.slide) copyP(this.tmp, out), copyP(out, under(LOW_C, this.tmp));
  }

  private hold(at: ClericGear['at'], now: number): void {
    const g = this.gear;
    if (g.at !== at) (g.was = g.at), (g.at = at), (this.gearAt = now);
    g.over = clamp((now - this.gearAt) / (at === 'away' ? 0.26 : 0.1));
  }
  /** Both hands wanted for something else (a fishing rod). */
  empty(now: number): void { this.hold('away', now), (this.gear.read = true); }

  pose(out: KP, n: Now): string {
    const { h, u, now } = n, was = this.act, g = this.gear;
    if (h.act !== was) {
      if (was === 'down') this.rose = now;
      if (was === 'roll') this.landed = now;
      if (!was) this.stood = now;
      this.act = h.act;
    }
    if (h.blocking && this.faith - h.stamina > 1.5) this.shook = now;
    this.faith = h.stamina;
    const kneel = h.act === 'idle' && !h.moving && !h.blocking ? kneelOf(h) : null, away = !!u.stowed || u.stowAt !== undefined;
    if (h.act !== 'idle' || h.moving || h.blocking || kneel) this.stood = now;
    if (this.aims(h) || h.blocking) this.fought = now;
    Object.assign(g, { read: false, flare: 0, tuck: 0, streak: NaN, end: 'right', left: h.act === 'throw' || h.blocking || !!kneel });
    this.hold(h.act === 'carry' || h.act === 'slam' || (away && h.act === 'idle' && !h.blocking && !kneel) || (kneel && this.kit === 'flail') ? 'away' : 'hand', now);
    out.face.fill(0), out.sh.fill(0);
    const key = kneel ? this.raise(out, kneel, h, now) : this.doing(out, n, away);
    g.read = !key;
    return key;
  }

  private doing(out: KP, n: Now, away: boolean): string {
    const { h, now, walk, full } = n, kit = this.kit;
    switch (h.act) {
      case 'charge': return this.gather(out, n), 'hold';
      case 'attack': return this.attack(out, n);
      case 'throw': return this.skill(out, n);
      case 'roll': return h.pounce ? '' : (this.roll(out, clamp(h.actT / WEAPONS[h.weapon].dodge.time)), 'roll');
      case 'hurt': {
        const t = h.actT, d = Math.max(0.2, h.actDur || 0.25);
        copyP(out, STRUCK_C);
        if (t >= 0.08) t < 0.16 ? mixInto(out, out, WINCE_C, smooth((t - 0.08) / 0.08)) : mixInto(out, WINCE_C, this.ready, 0.4 * smooth(clamp((t - 0.16) / (d - 0.1))));
        return 'hurt';
      }
      case 'down': {
        const t = h.actT;
        copyP(out, KNEES_C);
        if (t >= 0.18) mixInto(out, out, FALLEN_C, clamp((t - 0.18) / 0.26) ** 1.8);
        if (t > 0.44 && t < 0.6) out.pel[1] += 0.03 * Math.sin((Math.PI * (t - 0.44)) / 0.16);
        return (out.ch[2] += Math.sin(held20(now) * 1.8) * 0.03), 'down';
      }
      case 'idle': break;
      default: return '';
    }
    if (h.blocking) return this.guard(out, n), 'light';
    const rose = now - this.rose, landed = now - this.landed;
    if (rose < 0.6 && !(h.moving && rose > 0.2)) {
      rose < 0.26 ? mixInto(out, FALLEN_C, KNEEL_C, smooth(rose / 0.26)) : stepInto(out, KNEEL_C, EASY_C[kit], smooth((rose - 0.26) / 0.34));
      return 'rise';
    }
    if (h.moving) return clericRun(out, walk, full, kit, away), away ? 'go' : 'run';
    const wary = !n.peace && !away && now - this.fought < READY;
    copyP(out, away ? AWAY_C[kit] : wary ? this.ready : EASY_C[kit]);
    if (landed < 0.2) mixInto(out, under(CAUGHT, out), out, smooth(landed / 0.2));
    breathe(out, now);
    if (!wary) clericFidget(out, now - this.stood, kit);
    return away ? 'empty' : wary ? 'guard' : 'ease';
  }

  /** The light held up: he strains under it, and a blow on it drives him down. */
  private guard(out: KP, n: Now): void {
    const { h, now } = n, t = now - this.shook, q = held20(now), hit = t < SHOOK ? (t < 0.05 ? t / 0.05 : 1 - smooth((t - 0.05) / (SHOOK - 0.05))) : 0;
    copyP(out, LIGHT_UP[this.kit]);
    (out.hL[0] += Math.sin(q * 23) * 0.006), (out.hL[1] += Math.sin(q * 31) * 0.008);
    if (h.moving) this.step(out, n);
    if (hit > 0) mixInto(out, out, { ...out, ...BORNE, ...(h.moving ? { fL: out.fL, fR: out.fR } : {}) }, hit), (out.face[1] *= 1 + 0.5 * hit), (out.face[2] *= 1 + 0.5 * hit), (this.gear.flare = 0.7 * hit);
  }

  /** Knelt by a friend who is out (kneel.ts), turned to them, the light let down over them and growing. */
  private raise(out: KP, k: NonNullable<ReturnType<typeof kneelOf>>, h: Hero, now: number): string {
    if (now - this.knelt > 0.5) this.rose = -9;
    this.knelt = now;
    const j = held20(now), off = Math.atan2(k.dx, k.dy) - Math.atan2(h.fx, h.fy);
    copyP(out, OVER[this.kit]);
    (out.hL[0] += Math.sin(j * 2.6) * 0.05), (out.hL[1] += 0.03 * Math.sin(j * 1.7)), (out.ch[0] += 0.03 * Math.sin(j * 1.7));
    for (const i of [1, 2]) out.face[i] *= 0.6 + 0.6 * k.share + 0.12 * Math.sin(j * 9);
    turned(out, Math.atan2(Math.sin(off), Math.cos(off)));
    return 'raise';
  }

  private roll(out: KP, k: number): void {
    rollPose(out, k), out.sh.fill(0), (out.face[1] = 0.3), (this.gear.tuck = Math.min(1, k / 0.15) * (1 - smooth(clamp((k - 0.72) / 0.28))));
    // (Round, and up out of it on bent knees. Its angles have gone once about: a turn is taken off them.)
    if (k > 0.72) { for (const p of [out.pr, out.ch, out.hd]) p[0] -= TAU; for (const f of [out.fL, out.fR]) f[3] -= TAU; mixInto(out, out, under(CAUGHT, this.ready), smooth((k - 0.72) / 0.28)); }
  }

  /** The held blow gathering, by the room's clock: the smite called to the mace, or what is on the chain spun up over his head. */
  private gather(out: KP, n: Now): void {
    const { h, now } = n, w = WEAPONS[h.weapon], k = h.actT / Math.max(0.1, chargeFull(w, h) - CHARGE.start), q = held20(now), m = 0.004 + 0.012 * clamp(k - 0.7);
    if (this.kit === 'mace') {
      holdPose(out, SMITE, k, this.ready), (out.face[0] = 0.2 + 0.85 * clamp(k) + (k >= 1 ? 0.2 * Math.sin(q * 40) : 0));
      (out.hR[0] += Math.sin(q * 47) * m), (out.hR[1] += Math.cos(q * 61) * m);
    } else {
      const { lift, full } = WHIRL[this.kit], a = h.actT * ROUND, up = clamp(k / 0.3), flail = this.kit === 'flail', hand = flail ? out.hR : out.hL;
      keyed(out, [[0, this.ready], [0.18, lift, 1.6], [0.36, full, 1.4]], clamp(k));
      // (Round from his right, in front of him, to his left: as the sweep it is let go in.)
      (hand[0] -= Math.cos(a) * 0.05 * up), (hand[2] += Math.sin(a) * 0.05 * up);
      if (flail) (out.wR[0] = -Math.cos(a) * 0.5 * up), (out.wR[1] = 1), (out.wR[2] = Math.sin(a) * 0.5 * up);
      (out.sh[0] = -Math.cos(a) * up), (out.sh[1] = 0.12 * up), (out.sh[2] = Math.sin(a) * up);
      if (up >= 1) (this.gear.streak = now - 0.12), (this.gear.end = 'chain');
    }
    if (h.moving) this.step(out, n);
  }

  private attack(out: KP, n: Now): string {
    const { h, was, now } = n, s = n.swing(), kit = this.kit, q = h.actT - s.windup, g = this.gear;
    const sung = kit === 'flail' || (kit === 'censer' && (h.heavy || h.combo === 2));
    (g.end = sung ? 'chain' : 'right');
    if (q > 0 && q < s.active + (sung ? 0.07 : 0.03) && !(kit === 'mace' && h.heavy)) g.streak = now - q;
    if (!h.heavy) {
      this.swing(out, h, s, was);
      if (h.moving && !h.slide) this.step(out, n);
      return 'cut' + h.combo;
    }
    if (kit === 'mace') goPose(out, SMITE, h.actT, s, was, this.ready), q > 0 && (g.flare = 0.4 * Math.max(0, 1 - q / 0.3));
    else if (kit === 'flail') swingPose(out, LET_GO, h.actT, s, was, this.ready, 0.4);
    else this.whole(out, h.actT, s, was), (g.flare = q > 0 ? 0.5 * Math.max(0, 1 - q / 0.35) : 0);
    if (h.moving) this.step(out, n);
    return 'let go';
  }
  /** The whole turn round: wound back against it, once about in the active time, and stood out of it. */
  private whole(out: KP, t: number, s: Clock, was: KP): void {
    const w = s.windup, q = t - w, back = 0.7;
    if (q < 0) return void stepInto(out, was, turned(copyP(this.tmp, TURN), -back), 1 - (1 - clamp(t / w)) ** 2);
    const k = clamp(q / s.active), r = clamp((q - s.active) / s.recover), at = turned(copyP(this.tmp, TURN), -back + (TAU + back + 0.35) * k ** 0.9);
    if (r <= 0) return void copyP(out, at);
    const on = turned(copyP(this.tmp, TURN), 0.35 + 0.35 * smooth(clamp(r / 0.35)));
    (on.sh[0] *= 1 - clamp(r / 0.2)), (on.sh[2] *= 1 - clamp(r / 0.2));
    r < 0.35 ? copyP(out, on) : stepInto(out, on, this.ready, smooth((r - 0.35) / 0.65) * 0.95);
  }
  /** His feet walking under a blow or the light. */
  private step(out: KP, n: Now): void {
    feet(out, n.walk, n.full, 0.13, out.pel[2] * 0.5, 0.7);
    out.pr[1] = out.pr[1] * 0.5 + Math.atan2(n.walk.dx, Math.max(0.2, n.walk.dz)) * 0.5, (out.pel[1] = Math.max(out.pel[1], 0.78));
  }

  private skill(out: KP, n: Now): string {
    const { h, was, now } = n, g = this.gear, r = h.relic;
    if (h.signing || (r !== 'sanctuary' && r !== 'chain' && r !== 'light')) return '';
    const w = r === 'sanctuary' ? SANCTUARY : r === 'chain' ? CHAIN : LIGHT, q = h.actT - w.windup;
    castPose(out, rites(this.kit)[r], h.actT, { windup: w.windup, active: 0.05, recover: w.recover }, was, this.ready);
    if (r === 'chain') q > -0.05 && q < 0.1 && ((g.streak = now - q - 0.05), (g.end = 'chain'));
    else if (q > 0) g.flare = (r === 'light' ? 1.1 : 0.8) * Math.max(0, 1 - q / 0.4);
    return r;
  }
}
