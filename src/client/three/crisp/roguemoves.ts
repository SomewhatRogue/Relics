/**
 * What the crisp Rogue does, from what the room says he is doing: which key poses (roguekeys.ts, roguecuts.ts, rogueclaws.ts,
 * rogueskills.ts), how far through them by the room's own numbers, and what is in his hands (crisprogue.ts RogueGear). It keeps only what
 * the room does not say: since when he has stood, struck, stepped out of the dark. What it has no pose for is today's figure read (`pose` says '').
 */
import { CLAWS } from '../../../shared/claws';
import { CUT } from '../../../shared/cuttune';
import { KNIVES, RELICS, SMOKEBOMB, VANISH } from '../../../shared/tuning';
import { CHARGE, SHADOWSTEP, WEAPONS } from '../../../shared/tuning';
import { chargeFull } from '../../../sim/hero';
import type { Hero } from '../../../sim/types';
import type { Cast } from './castkeys';
import type { RogueGear } from './crisprogue';
import { feet } from './gait';
import { clamp, smooth } from './kit';
import type { Now } from './knightmoves';
import { castPose, swingPose } from './mageblend';
import { copyP, keyed, mixInto, newPose, stepInto, type KP } from './pose';
import type { Clock } from './rangerblend';
import { held20 } from './rangeridle';
import type { Cut } from './rangerkeys';
import type { RogueKit } from './roguearms';
import type { Side } from './roguelimbs';
import { CLAWS_R, COILED, CREEP, FLYING, RAKED, SPRING, WHEEL } from './rogueclaws';
import { BACKSTAB, COCKED, DAGGERS_R, FOLLOW, NEXT, SLIDE_R, SWORD_R, THROWN } from './roguecuts';
import { rogueFidget, weave } from './rogueidle';
import { AWAY_R, DASH, EASY_R, FALLEN_R, FLING, KNEEL_R, KNEES_R, READY_R, SKID, STRUCK_R, WINCE_R } from './roguekeys';
import { rogueRun } from './roguerun';
import { AIM, BREATH, CLOSED, DROPPED, FAN, FEED, FIND, LIFT, LOB, PUFF, RISE, SINK, STILLNESS, THROUGH, VEIL } from './rogueskills';

/** How long after a blow he stays on guard; coming out of a dash; out of a Shadow Step his next blow is a stab in the back for this long; a dart fed in (s). */
const WARY = 2.5, OUT = 0.26, BEHIND = 1.6, FED = 0.62;
/** What a cut leaves in the air: whose blades, how much of it at once, how long after (s). */
export interface Rake { hands: Side[]; long: number; hang: number; thrust?: boolean }
const HANDS: Side[][] = [['R'], ['L'], ['R'], ['R', 'L']], BOTH: Side[] = ['R', 'L'];

export class RogueMoves {
  private act = '';
  private fought = -9; private rose = -9; private landed = -9; private stood = -9; private stepped = -9; private puffed = -9; private gearAt = -9;
  /** This blow is the stab in the back. */
  private back = false;
  private readonly tmp = newPose();
  /** What he last showed, and what he showed as this act began: a dash, a gesture, a hurt are over too soon to be crossed into. */
  private readonly last = newPose();
  private readonly from = newPose();
  constructor(readonly kit: RogueKit, private readonly gear: RogueGear) {}
  private get ready(): KP { return READY_R[this.kit]; }

  /** The pose starts by itself from what was showing, with no crossing over. */
  strikes = (h: Hero): boolean => h.act === 'attack' || h.act === 'roll' || h.act === 'throw' || h.act === 'hurt';
  /** Taking aim he is turned just where the room has him, not to the nearest of sixteen points. */
  aims = (h: Hero): boolean => h.act === 'charge' || (h.act === 'attack' && h.heavy) || h.act === 'cut';

  private cut(h: Hero): Cut {
    if (h.heavy) return RAKED;
    if (h.slide) return SLIDE_R;
    if (this.back && !h.combo) return BACKSTAB;
    const all = this.kit === 'daggers' ? DAGGERS_R : this.kit === 'rapier' ? CLAWS_R : SWORD_R;
    return all[Math.min(h.combo, all.length - 1)];
  }
  /** The cut in progress, for its trail as well. */
  swing(out: KP, h: Hero, s: Clock, was: KP): void { swingPose(out, this.cut(h), h.actT, s, was, this.ready, h.slide ? 0.7 : h.heavy ? 0.5 : 0.4); }
  trails(h: Hero): Rake | null {
    const claws = this.kit === 'rapier', long = claws ? 0.075 : 0.065, hang = claws ? 0.07 : 0.035;
    if (h.act !== 'attack') return null;
    if (h.heavy) return claws ? { hands: BOTH, long, hang } : null;
    if (h.slide || (this.back && !h.combo)) return { hands: HANDS[0], long, hang };
    return { hands: claws && h.combo === 2 ? BOTH : this.kit === 'poisoner' ? HANDS[0] : HANDS[Math.min(h.combo, 3)], long, hang, thrust: this.kit === 'daggers' && h.combo === 3 };
  }

  private hold(at: RogueGear['at'], now: number): void {
    const g = this.gear;
    if (g.at !== at) (g.was = g.at), (g.at = at), (this.gearAt = now);
    (g.over = clamp((now - this.gearAt) / (at === 'away' ? 0.24 : 0.09))), (g.claws = at === 'hand' ? g.over : 1 - g.over);
  }
  /** Both hands wanted for something else (a fishing rod). */
  empty(now: number): void { this.hold('away', now), Object.assign(this.gear, { dark: 0, right: true, read: true }); }

  pose(out: KP, n: Now): string {
    const { h, u, now } = n, was = this.act, g = this.gear;
    if (h.act !== was) {
      if (!was) this.stood = now;
      if (was === 'down') this.rose = now;
      if (was === 'roll') this.landed = now;
      copyP(this.from, this.last), (this.act = h.act);
    }
    if (h.act === 'attack' && h.actT < 0.02) this.back = !h.heavy && !h.combo && now - this.stepped < BEHIND;
    if (h.act !== 'idle' || h.moving) this.stood = now;
    if (h.act === 'attack' || h.act === 'charge') this.fought = now;
    const away = !!u.stowed || u.stowAt !== undefined;
    (g.right = true), (g.dark = 0);
    this.hold(h.act === 'carry' || h.act === 'slam' || (away && h.act === 'idle') ? 'away' : 'hand', now);
    const key = this.doing(out, n, away);
    (g.read = !key), key && copyP(this.last, out);
    return key;
  }

  private doing(out: KP, n: Now, away: boolean): string {
    const { h, now, walk, full } = n;
    switch (h.act) {
      case 'charge': return this.hold_(out, n), 'hold';
      case 'attack':
        if (h.heavy && this.kit !== 'rapier') return this.kit === 'daggers' ? this.throw_(out, n) : this.puff(out, n);
        return this.swing(out, h, n.swing(), n.was), 'cut' + h.combo;
      case 'roll': return h.pounce ? this.fly(out, h) : this.dash(out, h);
      case 'throw': return this.skill(out, n);
      case 'cut': return this.long(out, h.actT);
      case 'hurt': {
        const t = h.actT, d = Math.max(0.2, h.actDur || 0.25);
        t < 0.17 ? keyed(out, [[0, this.from], [0.035, STRUCK_R, 1.5], [0.09, STRUCK_R], [0.17, WINCE_R, 1.4]], t) : mixInto(out, WINCE_R, this.ready, 0.5 * smooth(clamp((t - 0.17) / (d - 0.1))));
        return 'hurt';
      }
      case 'down': {
        const t = h.actT;
        t < 0.16 ? copyP(out, KNEES_R) : mixInto(out, KNEES_R, FALLEN_R, clamp((t - 0.16) / 0.26) ** 1.8);
        if (t > 0.42 && t < 0.58) out.pel[1] += 0.03 * Math.sin((Math.PI * (t - 0.42)) / 0.16);
        return (out.ch[2] += Math.sin(held20(now) * 1.8) * 0.03), 'down';
      }
      case 'idle': break;
      default: return '';
    }
    if (h.blocking) return '';
    const up = now - this.rose, down = now - this.landed, fed = now - this.puffed, wary = !n.peace && !away && now - this.fought < WARY;
    if (up < 0.5 && !(h.moving && up > 0.18)) {
      up < 0.22 ? mixInto(out, FALLEN_R, KNEEL_R, smooth(up / 0.22)) : stepInto(out, KNEEL_R, EASY_R[this.kit], smooth((up - 0.22) / 0.28));
      return 'rise';
    }
    if (h.moving) {
      rogueRun(out, walk, full, this.kit, away, wary);
      if (down < OUT) mixInto(out, { ...SKID, fL: out.fL, fR: out.fR }, out, smooth(clamp(down / OUT)));
      return away ? 'go' : 'run';
    }
    const at = away ? AWAY_R : wary ? this.ready : EASY_R[this.kit];
    copyP(out, at);
    if (this.kit === 'poisoner' && fed < FED && !away) keyed(out, [[0, DROPPED], [0.16, FIND], [0.26, FIND], [0.38, FEED], [0.46, FEED], [FED, this.ready, 1.6]], fed);
    if (down < OUT) mixInto(out, SKID, copyP(this.tmp, out), smooth(clamp((down - 0.05) / (OUT - 0.05))));
    weave(out, now, wary ? 1 : away ? 0.35 : 0.65);
    if (!wary) rogueFidget(out, now - this.stood, this.kit, away);
    return away ? 'empty' : wary ? 'guard' : 'ease';
  }

  /** The hold, by the room's clock: a knife cocked behind his ear, a breath drawn at the pipe, or the claws' long crouch. */
  private hold_(out: KP, n: Now): void {
    const { h, now } = n, w = WEAPONS[h.weapon], k = h.actT / Math.max(0.1, chargeFull(w, h) - CHARGE.start), q = held20(now), full = clamp((k - 1) * 6);
    if (this.kit === 'rapier') {
      // (His hips work from side to side, quicker as it comes on; at the full he is still but for a tremble.)
      keyed(out, [[0, this.ready], [0.3, CREEP, 1.8], [0.95, COILED, 1.5]], clamp(k));
      const sway = Math.sin(h.actT * (10 + 9 * clamp(k))) * 0.045 * clamp(k * 2) * (1 - full);
      (out.pel[0] += sway), (out.pr[2] += sway * 1.6), (out.pel[1] -= 0.02 * full);
    } else if (this.kit === 'daggers') keyed(out, [[0, this.ready], [0.5, COCKED, 2]], clamp(k)), (out.ch[1] -= 0.12 * clamp(k)), (out.hR[2] -= 0.05 * clamp(k));
    else keyed(out, [[0, this.ready], [0.22, LIFT, 1.5], [0.45, AIM, 1.6], [1, BREATH, 1.2]], clamp(k));
    const m = 0.004 + 0.008 * full;
    (out.hR[0] += Math.sin(q * 47) * m), (out.hR[1] += Math.cos(q * 61) * m), (out.hL[1] += Math.sin(q * 53) * m);
    if (h.moving) {
      const low = out.pel[1];
      feet(out, n.walk, n.full, 0.13, out.pel[2] * 0.5, 0.75), (out.pel[1] = Math.max(low, 0.56)), (out.hR[1] += out.pel[1] - low), (out.hL[1] += out.pel[1] - low);
      out.pr[1] = out.pr[1] * 0.5 + Math.atan2(n.walk.dx, Math.max(0.2, n.walk.dz)) * 0.5;
    }
  }

  /** The knife gone on the flat of the wind-up; the arm on through; the next one off the strap and in his hand. */
  private throw_(out: KP, n: Now): string {
    const { h, was } = n, s = n.swing(), q = h.actT - s.windup;
    if (q < 0) mixInto(out, was, COCKED, 0.5 * clamp(h.actT / s.windup));
    else keyed(out, [[0, was], [0.04, THROWN, 1.5], [0.12, FOLLOW, 1.6], [0.17, FOLLOW], [0.27, NEXT, 1.5], [0.36, this.ready, 1.6]], q);
    this.gear.right = q < 0.012 || q > 0.25;
    return 'throw';
  }
  private puff(out: KP, n: Now): string {
    const { h, was, now } = n, s = n.swing(), q = h.actT - s.windup * 0.5;
    if (q < 0) copyP(out, was);
    else keyed(out, [[0, was], [0.045, PUFF, 2], [0.14, PUFF], [0.33, DROPPED, 1.6], [9, DROPPED]], q);
    return (this.puffed = now), 'puff';
  }

  /** In the air: off low, stretched out long, wheeled over (today's figure turns him) with both fans up. */
  private fly(out: KP, h: Hero): string {
    keyed(out, [[0, this.from], [0.14, SPRING, 1.4], [0.36, FLYING, 1.5], [0.58, FLYING], [0.88, WHEEL, 1.3], [1, WHEEL]], clamp(h.actT / CLAWS.pounce.air));
    return 'fly';
  }
  /** The dash the way it goes, and out of it on a skid (between, he is gone: dashfx3d.ts). */
  private dash(out: KP, h: Hero): string {
    const k = clamp(h.actT / WEAPONS[h.weapon].dodge.time), on = h.rollDx * h.fx + h.rollDy * h.fy, side = h.rollDx * h.fy - h.rollDy * h.fx, from = on < -0.35 ? FLING : DASH;
    k < 0.7 ? keyed(out, [[0, this.from], [0.1, from, 1.5], [1, from]], k) : mixInto(out, from, SKID, smooth((k - 0.7) / 0.3));
    const a = Math.atan2(side, Math.max(0.25, Math.abs(on))) * (on < -0.35 ? -0.5 : 0.8) * (1 - clamp((k - 0.7) / 0.3));
    for (const r of [out.pr, out.ch]) r[1] += a;
    return 'dash';
  }

  private skill(out: KP, n: Now): string {
    const { h, now } = n, t = h.actT, was = this.from;
    if (h.signing) {
      const w = SHADOWSTEP.windup, q = t - w;
      this.stepped = this.fought = now;
      (this.gear.dark = q < 0 ? clamp(t / w) : 1 - clamp(q / 0.07)), q < 0 ? mixInto(out, was, SINK, smooth(clamp(t / w))) : mixInto(out, SINK, RISE, smooth(clamp(q / 0.1)));
      return 'step';
    }
    const [c, w]: [Cast, { windup: number; recover: number }] = h.relic === 'vanish' ? [VEIL, VANISH] : h.relic === 'knives' ? [FAN, KNIVES] : h.relic === 'smoke' ? [LOB, SMOKEBOMB] : [LOB, RELICS[h.relic]];
    castPose(out, c, t, { windup: w.windup, active: 0.05, recover: w.recover }, was, this.ready);
    return h.relic;
  }
  /** His Deep skill (shared/cuttune.ts): not a hair moving, then through them, then the blade put slowly away. */
  private long(out: KP, t: number): string {
    const a = CUT.stance, b = a + CUT.dash, c = CUT.sheathe;
    keyed(out, [[0, this.ready], [0.16, STILLNESS, 2], [a, STILLNESS], [a + CUT.dash * 0.6, THROUGH, 2], [b + c * 0.25, THROUGH], [b + c * 0.8, CLOSED, 1.3], [9, CLOSED]], t);
    return 'long';
  }
}
