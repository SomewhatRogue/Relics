/**
 * What the crisp Rogue does, from what the room says he is doing: which key poses (roguekeys.ts, roguecuts.ts, rogueclaws.ts,
 * rogueskills.ts), how far through them by the room's own numbers, and what is in his hands (crisprogue.ts RogueGear). It keeps only what
 * the room does not say: since when he has stood, struck, stepped out of the dark. What it has no pose for is today's figure read (`pose` says '').
 */
import { CUT_TOTAL } from '../../../shared/cuttune';
import { KNIVES, RELICS, SHADOWSTEP, SMOKEBOMB, VANISH } from '../../../shared/tuning';
import type { Hero } from '../../../sim/types';
import type { Cast } from './castkeys';
import type { RogueGear } from './crisprogue';
import { clamp, smooth } from './kit';
import type { Now } from './knightmoves';
import { castPose, swingPose } from './mageblend';
import { copyP, keyed, mixInto, newPose, stepInto, type KP } from './pose';
import type { Clock } from './rangerblend';
import { held20 } from './rangeridle';
import type { Cut } from './rangerkeys';
import type { RogueKit } from './roguearms';
import type { Side } from './roguelimbs';
import { dashPose, flyPose, holdPose, longPose } from './rogueblend';
import { CLAWS_R, RAKED } from './rogueclaws';
import { BACKSTAB, COCKED, DAGGERS_R, FOLLOW, NEXT, SLIDE_R, SWORD_R, THROWN } from './roguecuts';
import { rogueFidget, weave } from './rogueidle';
import { AWAY_R, DAZED_R, EASY_R, FALLEN_R, KNEEL_R, KNEES_R, READY_R, SKID, STRUCK_R, WINCE_R } from './roguekeys';
import { rogueRun } from './roguerun';
import { DROPPED, FAN, FEED, FIND, LOB, PUFF, RISE, SINK, VEIL } from './rogueskills';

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
  /** What he last showed, and what he showed as this act or this blow began: all of them start from that, too short to be crossed into. */
  private readonly last = newPose();
  readonly from = newPose();
  private t = 0;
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
    if (h.slide || (this.back && !h.combo)) return { hands: HANDS[0], long, hang, thrust: !h.slide && !claws };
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
    const { h, u, now } = n, was = this.act, g = this.gear, fresh = h.act !== was || h.actT < this.t - 0.04;
    if (fresh) copyP(this.from, this.last);
    this.t = h.actT;
    if (h.act !== was) {
      if (!was) this.stood = now;
      if (was === 'down') this.rose = now;
      if (was === 'roll') this.landed = now;
      this.act = h.act;
    }
    if (h.act === 'attack' && fresh) this.back = !h.heavy && !h.combo && now - this.stepped < BEHIND;
    if (h.act !== 'idle' || h.moving) this.stood = now;
    if (h.act === 'attack' || h.act === 'charge') this.fought = now;
    const away = !!u.stowed || u.stowAt !== undefined;
    (g.right = true), (g.dark = 0);
    this.hold(h.act === 'carry' || h.act === 'slam' || (away && h.act === 'idle') || (h.act === 'cut' && h.actT > CUT_TOTAL - 0.16) ? 'away' : 'hand', now);
    const key = this.doing(out, n, away);
    (g.read = !key), key && copyP(this.last, out);
    return key;
  }

  private doing(out: KP, n: Now, away: boolean): string {
    const { h, now, walk, full } = n;
    switch (h.act) {
      case 'charge': return holdPose(out, n, this.kit, this.ready), 'hold';
      case 'attack':
        if (h.heavy && this.kit !== 'rapier') return this.kit === 'daggers' ? this.throw_(out, n) : this.puff(out, n);
        return this.swing(out, h, n.swing(), this.from), 'cut' + h.combo;
      case 'roll': return h.pounce ? flyPose(out, h, this.from) : dashPose(out, h, this.from);
      case 'throw': return this.skill(out, n);
      case 'cut': return longPose(out, h.actT, this.ready);
      case 'hurt': {
        const t = h.actT, d = Math.max(0.2, h.actDur || 0.25);
        t < 0.17 ? keyed(out, [[0, this.from], [0.035, STRUCK_R, 1.5], [0.09, STRUCK_R], [0.17, WINCE_R, 1.4]], t) : mixInto(out, WINCE_R, this.ready, 0.5 * smooth(clamp((t - 0.17) / (d - 0.1))));
        return 'hurt';
      }
      case 'stun': {
        const t = held20(now) * 3.2, s = Math.sin(t), c = Math.cos(t);
        copyP(out, DAZED_R), (out.pel[0] += s * 0.07), (out.pr[2] += s * 0.1), (out.ch[2] -= s * 0.2), (out.ch[0] += c * 0.1), (out.hd[2] += s * 0.35), (out.hd[1] += c * 0.25), (out.hR[0] += s * 0.1), (out.hL[0] += s * 0.1);
        return 'dazed';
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

  /** The knife gone on the flat of the wind-up; the arm on through; the next one off the strap and in his hand. */
  private throw_(out: KP, n: Now): string {
    const { h } = n, was = this.from, s = n.swing(), q = h.actT - s.windup;
    if (q < 0) mixInto(out, was, COCKED, 0.5 * clamp(h.actT / s.windup));
    else keyed(out, [[0, was], [0.04, THROWN, 1.5], [0.12, FOLLOW, 1.6], [0.17, FOLLOW], [0.27, NEXT, 1.5], [0.36, this.ready, 1.6]], q);
    this.gear.right = q < 0.012 || q > 0.25;
    return 'throw';
  }
  private puff(out: KP, n: Now): string {
    const { h, now } = n, was = this.from, s = n.swing(), q = h.actT - s.windup * 0.5;
    if (q < 0) copyP(out, was);
    else keyed(out, [[0, was], [0.045, PUFF, 2], [0.14, PUFF], [0.33, DROPPED, 1.6], [9, DROPPED]], q);
    return (this.puffed = now), 'puff';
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
}
