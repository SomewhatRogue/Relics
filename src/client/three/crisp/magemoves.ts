/**
 * What the crisp Mage does, from what the room says he is doing: which key poses (magekeys.ts, castkeys.ts, skillkeys.ts), how
 * far through them by the room's own numbers (`actT` against the wind-up, the hold and the recovery), and what is in his hands
 * (crispmage.ts MageGear). It keeps only what the room does not say: since when he has stood, cast or fallen. What it has no
 * pose for is today's figure read, as the Warrior's is (`pose` says '').
 */
import { CHARGE, FIRE_RING, GRASP, MANA_SHIELD, TETHER, WEAPONS, type Element, type MageKit } from '../../../shared/tuning';
import { castElement } from '../../../sim/channel';
import { chargeFull } from '../../../sim/hero';
import type { Hero } from '../../../sim/types';
import { FLICKS, POINT, STAFF_HOLDS, SWEEP, WAND_HOLD, type Hold } from './castkeys';
import type { MageGear } from './crispmage';
import { feet } from './gait';
import { clamp, smooth } from './kit';
import { K } from './knightkeys';
import type { Now } from './knightmoves';
import { castPose, goPose, holdPose, mageRun, swingPose } from './mageblend';
import { AWAY_M, BURST, EASY_M, FALLEN_M, FOLD, KNEEL_M, KNEES_M, LOW_M, READY_M, STAVES, STRUCK_M, WARD_M, WINCE_M } from './magekeys';
import { mageFidget } from './mageidle';
import { copyP, mixInto, newPose, stepInto, type KP } from './pose';
import { under, type Clock } from './rangerblend';
import { breathe, held20 } from './rangeridle';
import { BLADES, BLADE_HOLD, RUSH, gestures } from './skillkeys';

/** How long after a spell he stands ready (s); how long coming out of a blink takes. */
const READY = 2.5, OUT = 0.3;
export class MageMoves {
  private act = '';
  private fought = -9; private rose = -9; private landed = -9; private stood = -9; private warded = -9; private gearAt = -9;
  private wardAt: number | undefined;
  private readonly tmp = newPose();
  constructor(readonly kit: MageKit, private readonly gear: MageGear) {}
  private get ready(): KP { return READY_M[this.kit]; }

  /** He strikes or casts: the pose starts from what was showing, with no crossing over. */
  strikes = (h: Hero): boolean => h.act === 'attack';
  /** Casting, he is turned just where the room has him, not to the nearest of sixteen points. */
  aims = (h: Hero): boolean => h.act === 'charge' || h.act === 'attack' || h.act === 'throw';
  /** The blow in progress, for its trail: the staff's sweep and the blade's cuts leave one, a spell none. */
  trails = (h: Hero): boolean => this.kit !== 'wand' && !h.heavy;
  swing(out: KP, h: Hero, s: Clock, was: KP): void {
    const sweep = this.kit === 'staff', c = sweep ? SWEEP : BLADES[Math.min(h.combo, 2)], by = h.slide ? 0.7 : sweep ? 0.45 : 0.35;
    swingPose(out, c, h.actT, s, was, this.ready, by);
    if (h.slide) this.low(out);
  }
  private low(out: KP): void { copyP(this.tmp, out), copyP(out, under(LOW_M, this.tmp)); }

  private hold(at: MageGear['at'], now: number): void {
    const g = this.gear;
    if (g.at !== at) (g.was = g.at), (g.at = at), (this.gearAt = now);
    g.over = clamp((now - this.gearAt) / (at === 'away' ? 0.26 : 0.1));
  }
  /** Both hands wanted for something else (a fishing rod). */
  empty(now: number): void { this.hold('away', now); }

  pose(out: KP, n: Now): string {
    const { h, u, now } = n, was = this.act, g = this.gear;
    if (h.act !== was) {
      if (was === 'down') this.rose = now;
      if (was === 'roll') this.landed = now;
      if (!was) this.stood = now;
      this.act = h.act;
    }
    if (h.wardAt !== this.wardAt) (this.warded = now), (this.wardAt = h.wardAt);
    if (h.act !== 'idle' || h.moving) this.stood = now;
    if (this.aims(h) || h.act === 'bash') this.fought = now;
    const away = !!u.stowed || u.stowAt !== undefined, down = now - this.landed;
    (g.thin = 0), (g.flare = down < 0.45 ? (1 - down / 0.45) ** 1.5 : 0), (g.hat = h.act === 'down' ? smooth(clamp((h.actT - 0.2) / 0.34)) : 1 - smooth(clamp((now - this.rose - 0.06) / 0.26)));
    this.hold(h.act === 'carry' || h.act === 'slam' || (away && h.act === 'idle') ? 'away' : 'hand', now);
    out.face.fill(0);
    return this.doing(out, n, away);
  }

  private doing(out: KP, n: Now, away: boolean): string {
    const { h, now, walk, full } = n, kit = this.kit, el = castElement(h), staff = kit === 'staff';
    switch (h.act) {
      case 'charge': return this.gather(out, n, el), 'hold';
      case 'attack': return this.attack(out, n, el);
      case 'throw': return this.skill(out, n);
      case 'bash':
        if (!h.rush) return '';
        copyP(out, RUSH), (out.pel[2] += 0.02 * Math.sin(held20(now) * 40)), (out.face[1] = 1);
        return 'rush';
      case 'roll': {
        if (h.pounce) return '';
        // Out: folded in on himself, drawn up into a line and gone. In: out of the line, low, all thrown wide.
        const k = clamp(h.actT / WEAPONS[h.weapon].dodge.time);
        k < 0.6 ? mixInto(out, this.ready, FOLD, smooth(clamp(k / 0.35))) : mixInto(out, FOLD, BURST, (k - 0.6) / 0.4);
        if (staff) out.wR = STAVES.kneel.slice();
        this.gear.thin = Math.sin(Math.PI * clamp(k)) ** 0.7, (this.gear.flare = clamp((k - 0.6) / 0.4));
        return 'blink';
      }
      case 'hurt': {
        const t = h.actT, d = Math.max(0.2, h.actDur || 0.25);
        this.with(out, STRUCK_M, 'struck');
        if (t >= 0.08) t < 0.16 ? mixInto(out, out, this.with(this.tmp, WINCE_M, 'wince'), smooth((t - 0.08) / 0.08)) : mixInto(out, this.with(this.tmp, WINCE_M, 'wince'), this.ready, 0.4 * smooth(clamp((t - 0.16) / (d - 0.1))));
        return (out.face[0] = 0), 'hurt';
      }
      case 'down': {
        const t = h.actT;
        this.with(out, KNEES_M, 'knees');
        if (t >= 0.18) mixInto(out, out, this.with(this.tmp, FALLEN_M, 'fallen'), clamp((t - 0.18) / 0.26) ** 1.8);
        if (t > 0.44 && t < 0.6) out.pel[1] += 0.03 * Math.sin((Math.PI * (t - 0.44)) / 0.16);
        return (out.ch[2] += Math.sin(held20(now) * 1.8) * 0.03), 'down';
      }
      case 'idle': break;
      default: return '';
    }
    if (h.blocking) return '';
    const rose = now - this.rose, landed = now - this.landed, easy = EASY_M[kit];
    if (rose < 0.6 && !(h.moving && rose > 0.2)) {
      this.with(this.tmp, KNEEL_M, 'kneel');
      rose < 0.26 ? mixInto(out, this.with(out, FALLEN_M, 'fallen'), this.tmp, smooth(rose / 0.26)) : stepInto(out, this.tmp, easy, smooth((rose - 0.26) / 0.34));
      return 'rise';
    }
    if (h.moving) return mageRun(out, walk, full, kit, away), away ? 'go' : 'run';
    const wary = !n.peace && !away && now - this.fought < READY, ward = now - this.warded;
    copyP(out, away ? AWAY_M : h.stream ? POINT : wary ? this.ready : easy);
    if (h.stream && !away) (out.face[1] = 0.5 + 0.3 * Math.sin(held20(now) * 31)), (out.hR[1] += Math.sin(held20(now) * 47) * 0.01);
    if (landed < OUT) mixInto(out, this.with(this.tmp, BURST), out, smooth(clamp(landed / OUT)));
    // His magic takes a blow: the blade up across him till the shell has stopped ringing.
    if (kit === 'spellblade' && !away && ward < MANA_SHIELD.crack) mixInto(out, out, WARD_M, Math.min(1, ward / 0.05) * (1 - smooth(clamp((ward - 0.2) / 0.15))));
    breathe(out, now);
    if (!wary && !h.stream) mageFidget(out, now - this.stood, kit, away);
    return h.stream ? 'stream' : away ? 'empty' : wary ? 'guard' : 'ease';
  }
  /** A key pose for any of the three, the staff's own way with it. */
  private with(out: KP, p: KP, way?: keyof typeof STAVES): KP {
    copyP(out, p);
    if (this.kit === 'staff') out.wR = (way ? STAVES[way] : STAVES.kneel).slice();
    return out;
  }

  /** A spell gathering, by the room's clock: at the full it strains, and held on it shakes. */
  private gather(out: KP, n: Now, el: Element): void {
    const { h, now } = n, w = WEAPONS[h.weapon], full = Math.max(0.1, chargeFull(w, h) - CHARGE.start), k = h.actT / full, q = held20(now), m = 0.005 + 0.012 * clamp(k - 0.8);
    holdPose(out, this.held(el), k, this.ready);
    (out.face[1] = clamp(k) * (k >= 1 ? 1 + 0.15 * Math.sin(q * 40) : 1)), (this.gear.flare = 0.25 * clamp(k) ** 2);
    (out.hR[0] += Math.sin(q * 47) * m), (out.hR[1] += Math.cos(q * 61) * m), (out.hL[1] += Math.sin(q * 53) * m);
    if (h.moving) this.step(out, n);
  }
  private held(el: Element): Hold { return this.kit === 'wand' ? WAND_HOLD : this.kit === 'staff' ? STAFF_HOLDS[el] : BLADE_HOLD; }

  private attack(out: KP, n: Now, el: Element): string {
    const { h, was } = n, s = n.swing(), q = h.actT - s.windup, glow = q < 0 ? 0.35 + 0.65 * clamp(h.actT / s.windup) : Math.max(0, 1 - q / 0.12);
    if (h.heavy) goPose(out, this.held(el), h.actT, s, was, this.ready), (this.gear.flare = q < 0 ? 0.2 : 0.7 * Math.max(0, 1 - q / 0.3));
    else if (this.kit === 'wand') castPose(out, FLICKS[el], h.actT, s, was, this.ready);
    else return this.swing(out, h, s, was), (out.face[1] = glow * 0.6), h.moving && !h.slide && this.step(out, n), 'cut' + h.combo;
    if (h.slide) this.low(out);
    else if (h.moving) this.step(out, n);
    return (out.face[1] = glow), h.heavy ? 'loose' : 'cast';
  }
  /** His feet walking under a spell. */
  private step(out: KP, n: Now): void {
    feet(out, n.walk, n.full, 0.08, out.pel[2] * 0.5, 0.6);
    out.pr[1] = out.pr[1] * 0.5 + Math.atan2(n.walk.dx, Math.max(0.2, n.walk.dz)) * 0.5, (out.pel[1] = Math.max(out.pel[1], 0.84));
  }

  private skill(out: KP, n: Now): string {
    const { h, was } = n, g = gestures(this.kit);
    if (h.signing) return '';
    const [c, w] = h.relic === 'grasp' ? [g.grasp, GRASP] : h.relic === 'firering' ? [g.ring, FIRE_RING] : h.relic === 'tether' ? [g.tether, TETHER] : [null, null];
    if (!c) return '';
    const q = h.actT - w.windup;
    castPose(out, c, h.actT, { windup: w.windup, active: 0.05, recover: w.recover }, was, K({ face: [0, 0, 0, 0, 0] }, this.ready));
    out.face[1] = q < 0 ? clamp(h.actT / w.windup) : Math.max(0, 1 - q / 0.2);
    if (h.relic === 'firering' && q > 0) this.gear.flare = 1.2 * Math.max(0, 1 - q / 0.35);
    return h.relic;
  }
}
