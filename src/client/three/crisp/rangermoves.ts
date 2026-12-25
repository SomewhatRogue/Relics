/**
 * What the crisp Ranger does, from what the room says she is doing: which key poses (rangerkeys.ts, shotkeys.ts), how far
 * through them by the room's own numbers (`actT` against the draw, the wind-up and the recovery), and what is in her hands
 * (crispranger.ts Gear). It keeps only what the room does not say: whether an arrow is on the string yet, and since when she has
 * stood. What it has no pose for is today's figure read, as the Warrior's is (`pose` says '').
 */
import type { Hero } from '../../../sim/types';
import { knows } from '../../../sim/types';
import { chargeFull } from '../../../sim/hero';
import { strain } from '../../../sim/longdraw';
import { VOLLEY, HEARTSEEKER } from '../../../shared/skillkit';
import { CHARGE, WEAPONS } from '../../../shared/tuning';
import { SHOTS, SKY, WIND_STOOD, WIND_WALK, type Shots } from './shotkeys';
import type { BowKind } from './bowshape';
import type { Gear } from './crispranger';
import { feet, type Walker } from './gait';
import { clamp, smooth } from './kit';
import { K } from './knightkeys';
import { rollPose, type Now } from './knightmoves';
import { copyP, keyed, mixInto, newPose, stepInto, type KP } from './pose';
import { cutPose, under, type Clock } from './rangerblend';
import { breathe, fidget, held20 } from './rangeridle';
import { AWAY, BLADED, CATCH, CUTS, DROP, EASY, FALLEN, KNEEL, KNEES, PUSH, REACH, SLIDE, STRUCK, TUCK, WINCE } from './rangerkeys';
import { rangerRun } from './rangerrun';

/** How long after a shot she stands ready, and after a cut keeps the sword out (s). */
const READY = 2.5, OUT = 1.4;
export class RangerMoves {
  /** An arrow on the string. */
  private on = false;
  private act = '';
  private since = 0;
  private shot = -9; private cut = -9; private rose = -9; private landed = -9; private loosed = -9; private stood = -9; private bowAt = -9;
  /** How long this draw spends fetching its arrow. */
  private fetch = 0;
  private readonly s: Shots;
  private readonly tmp = newPose();
  constructor(readonly kind: BowKind, private readonly gear: Gear) { this.s = SHOTS[kind]; }
  private get xbow(): boolean { return this.kind === 'crossbow'; }

  /** She strikes or shoots: the pose starts from what was showing, with no crossing over. */
  strikes = (h: Hero): boolean => h.act === 'attack';
  /** Shooting, she is turned just where the room has her, not to the nearest of sixteen points. */
  aims = (h: Hero): boolean => h.act === 'charge' || (h.act === 'attack' && h.heavy);
  /** The cut in progress, for its trail. */
  swing(out: KP, h: Hero, s: Clock, was: KP): void { cutPose(out, h.slide ? SLIDE : CUTS[Math.min(h.combo, 1)], h.actT, s, was, h.slide ? 0.7 : 0.35); }

  private bow(to: Gear['bow'], now: number): void {
    const g = this.gear;
    if (g.bow !== to) (g.was = g.bow), (g.bow = to), (this.bowAt = now);
    g.over = clamp((now - this.bowAt) / (to === 'back' ? 0.24 : 0.12));
  }

  /** Both hands wanted for something else (a fishing rod): the bow on her back, nothing in them. */
  empty(now: number): void {
    Object.assign(this.gear, { sword: false, string: false, arrow: 'none', winding: false }), (this.on = false), this.bow('back', now);
  }

  pose(out: KP, n: Now): string {
    const { h, u, now } = n, g = this.gear, was = this.act;
    if (h.act !== was) {
      if (!was) this.stood = now;
      if (was === 'down') this.rose = now;
      if (was === 'roll') this.landed = now;
      (this.act = h.act), (this.since = now), (this.loosed = -9);
      this.fetch = h.act !== 'charge' || this.on || h.actT > 0.2 ? 0 : this.s.fetch;
    }
    const shooting = h.act === 'attack' && h.heavy, away = !!u.stowed || u.stowAt !== undefined, early = shooting && h.actT < n.swing().windup * 0.6;
    Object.assign(g, { sword: false, string: false, arrow: 'none', hum: 0, winding: false, bolt: this.xbow && (!h.xbowEmpty || early), wind: !this.xbow ? 0 : !h.xbowEmpty || early ? 1 : (h.xbowWind ?? 0) });
    if (h.act !== 'idle' || h.moving) this.stood = now;
    const key = this.doing(out, n, away);
    // (A pose of today's: the bow in her hand, or on her back when both hands are full.)
    if (!key) this.on = false, this.bow(away || h.act === 'carry' || h.act === 'slam' ? 'back' : 'hand', now);
    return key;
  }

  private doing(out: KP, n: Now, away: boolean): string {
    const { h, now, walk, full } = n, g = this.gear;
    switch (h.act) {
      case 'charge': return this.bow('hand', now), this.draw(out, n), 'draw';
      case 'attack':
        this.bow('hand', now);
        if (h.heavy) return this.loose(out, h.actT, n.swing().windup * 0.6, n.was, now), 'loose';
        (g.sword = true), (this.on = false), (this.cut = now), this.swing(out, h, n.swing(), n.was);
        return 'cut';
      case 'roll': {
        if (h.pounce) return '';
        this.bow('hand', now);
        const k = clamp(h.actT / WEAPONS[h.weapon].dodge.time);
        // (A jump away faces the threat; aimed on or to the side it is a roll that way: heropose3d.ts.)
        if (h.rollDx * h.fx + h.rollDy * h.fy > -0.4) return this.roll(out, k), 'roll';
        return this.jump(out, n, k), 'jump';
      }
      case 'hurt': {
        this.bow('hand', now), (this.on = false);
        const t = h.actT, d = Math.max(0.2, h.actDur || 0.25);
        t < 0.08 ? copyP(out, STRUCK) : t < 0.16 ? mixInto(out, STRUCK, WINCE, smooth((t - 0.08) / 0.08)) : mixInto(out, WINCE, this.s.set, 0.4 * smooth(clamp((t - 0.16) / (d - 0.1))));
        out.face[1] = out.face[2] = 0;
        return 'hurt';
      }
      case 'down': {
        this.bow('hand', now), (this.on = false);
        const t = h.actT;
        t < 0.18 ? copyP(out, KNEES) : mixInto(out, KNEES, FALLEN, clamp((t - 0.18) / 0.26) ** 1.8);
        if (t > 0.44 && t < 0.6) out.pel[1] += 0.03 * Math.sin((Math.PI * (t - 0.44)) / 0.16);
        // (A crossbow lies on its side already. She is still breathing.)
        if (this.xbow) out.face[0] = 0;
        out.ch[2] += Math.sin(held20(now) * 1.8) * 0.03;
        return 'down';
      }
      case 'throw': return this.skill(out, n);
      case 'idle': break;
      default: return '';
    }
    if (h.blocking) return '';
    const up = now - this.rose, down = now - this.landed;
    if (up < 0.6 && !(h.moving && up > 0.2)) {
      this.bow('hand', now);
      up < 0.26 ? mixInto(out, FALLEN, KNEEL, smooth(up / 0.26)) : stepInto(out, KNEEL, EASY[this.kind], smooth((up - 0.26) / 0.34));
      return 'rise';
    }
    const wary = !n.peace && !away && now - this.shot < READY, sworded = !away && now - this.cut < OUT, winding = this.xbow && h.xbowEmpty && !away;
    if (h.moving) {
      this.on = false;
      this.bow(away ? 'back' : 'hand', now), (g.sword = sworded && now - this.cut < 0.7);
      rangerRun(out, walk, full, this.kind, away, g.sword);
      if (winding) this.crank(out, h, WIND_WALK, true);
      return away ? 'go' : winding ? 'gowind' : 'run';
    }
    if (winding && !sworded) return this.bow('ground', now), this.crank(out, h, WIND_STOOD, false), 'wind';
    this.bow(away ? 'back' : 'hand', now);
    if (sworded) return (g.sword = true), mixInto(out, BLADED, BLADED, 0), breathe(out, now), 'guard';
    if (wary) {
      // The next arrow fetched over the shoulder and set.
      const t = now - this.since - 0.06;
      this.on || this.xbow || t > this.s.fetch ? (this.on = !this.xbow) : 0;
      if (this.xbow || this.on) copyP(out, this.s.set), (g.string = this.on), (g.arrow = this.on ? 'string' : 'none');
      else this.nock(out, Math.max(0, t) / this.s.fetch);
      if (down < 0.22) mixInto(out, under(CATCH, this.s.set), out, smooth(clamp(down / 0.22)));
      return breathe(out, now), 'guard';
    }
    this.on = false;
    copyP(out, away ? AWAY : EASY[this.kind]);
    if (down < 0.22) mixInto(out, under(CATCH, out), copyP(this.tmp, out), smooth(clamp(down / 0.22)));
    breathe(out, now), fidget(out, now - this.stood, away);
    return away ? 'empty' : 'ease';
  }

  /** An arrow fetched: `q` 0 to 1, a hand to the feathers at her shoulder, down with one, and onto the string. */
  private nock(out: KP, q: number): void {
    const g = this.gear, set = this.s.set, at = K({ ...REACH, hd: [set.hd[0], -0.25, 0], face: [set.face[0], 0.17, 0, 0, 0] }, set);
    if (q < 0.42) return void copyP(out, at);
    const k = smooth((q - 0.42) / 0.58);
    mixInto(out, at, set, k);
    // (Brought round clear of her arm, not through her shoulder.)
    out.hR[0] -= 0.16 * Math.sin(Math.PI * k), (out.hR[2] += 0.1 * Math.sin(Math.PI * k));
    (g.arrow = k > 0.85 ? 'string' : 'hand'), (g.string = k > 0.85);
  }

  /** Drawn, by the room's clock: half way there it is half drawn; at the full draw all of her is behind it. */
  private draw(out: KP, n: Now): void {
    const { h, now } = n, g = this.gear, s = this.s, w = WEAPONS[h.weapon], full = Math.max(0.1, chargeFull(w, h) - CHARGE.start), t = h.actT, f = now - this.since;
    if (f < this.fetch) this.nock(out, f / this.fetch);
    else {
      const a = Math.min(0.42, (this.fetch + 0.03) / full), k = clamp(t / full), past = t - full;
      keyed(out, this.xbow ? [[0, s.set], [0.45, s.lift], [0.92, s.full, 2]] : [[a, s.set], [a + (0.5 - a) * 0.55, s.lift], [0.5, s.half], [0.97, s.full, 1.25]], k);
      if (!this.xbow) (this.on = true), (g.string = true), (g.arrow = 'string');
      if (past > 0) {
        // Full: a last inch, then still; held too long it shakes and creeps (weapons.ts `tire`).
        const tire = w.tire ? clamp((strain(h, past) - w.tire.after) / w.tire.over) : 0, m = (this.xbow ? 0.002 : 0.004) + 0.014 * tire, q = held20(now), inch = Math.min(1, past / 0.08);
        out.pel[1] -= 0.015 * inch, (out.ch[1] -= (this.xbow ? 0 : 0.05) * inch), (out.face[1] += (this.xbow ? 0 : 0.015) * inch - 0.1 * tire);
        out.hL[1] += Math.sin(q * 47) * m, (out.hL[0] += Math.cos(q * 61) * m), (out.eR[1] += Math.sin(q * 53) * m * 8);
      }
    }
    if (h.moving) this.step(out, n);
  }
  /** Her feet walking under a shot. */
  private step(out: KP, n: Now): void {
    feet(out, n.walk, n.full, 0.1, out.pel[2] * 0.5, 0.75);
    out.pr[1] = -0.3 + Math.atan2(n.walk.dx, Math.max(0.2, n.walk.dz)) * 0.5, (out.pel[1] = Math.max(out.pel[1], 0.8));
  }

  /** Let go: the string home at once, the hand flying back past her ear, the bow dropping forward; the last of it before the next is fetched. */
  private loose(out: KP, t: number, at: number, was: KP, now: number): void {
    const g = this.gear, s = this.s;
    (this.shot = now);
    if (t < at) return copyP(out, was), void (this.xbow || ((g.string = true), (g.arrow = 'string')));
    const q = t - at;
    this.on = false;
    keyed(out, [[0, was], [0.05, s.loose, 2.5], [0.17, s.loose], [0.36, s.after, 1.6], [9, s.after]], q);
    g.hum = 0.05 * Math.sin(q * 90) * Math.exp(-q * 16);
    if (this.xbow) (g.bolt = false), (g.wind = 0);
  }

  private crank(out: KP, h: Hero, at: KP, going: boolean): void {
    const g = this.gear, k = h.xbowWind ?? 0;
    (g.winding = true), (g.wind = k), (g.crank = k * Math.PI * 5), (g.bolt = k > 0.93);
    if (!going) return void (copyP(out, at), (out.pel[1] += Math.sin(g.crank * 2) * 0.02), (out.ch[1] = Math.sin(g.crank) * 0.2), (out.ch[2] = Math.cos(g.crank) * 0.1));
    for (const part of ['hL', 'sh', 'eL', 'hR', 'eR', 'face', 'hd'] as const) out[part] = at[part].slice();
  }

  /** The jump back, the bow still on whatever she jumped from: the quick shot goes as the room says it went (sim/ladderranger.ts). */
  private jump(out: KP, n: Now, k: number): void {
    const { h, now } = n, g = this.gear, s = this.s, went = !!(h.jumpShot || h.airShot);
    if (went && this.loosed < 0) this.loosed = now;
    const t = now - this.loosed, able = !this.xbow && !went && knows(h, 'leave');
    if (went) this.loose(this.tmp, Math.min(t, 0.17), 0, s.half, now);
    else copyP(this.tmp, s.half), this.tmp.face[2] = able || this.xbow ? 1 : 0, (g.string = able), (g.arrow = able ? 'string' : 'none');
    const top = this.tmp;
    keyed(out, [[0, under(PUSH, top)], [0.35, under(TUCK, top), 1.6], [0.72, under(DROP, top)], [1, under(CATCH, top)]], k);
    if (!went) this.on = false;
  }
  private roll(out: KP, k: number): void {
    rollPose(out, k), (this.on = false);
    // (The bow held level across her, turning over with her.)
    (out.face[0] = -Math.PI / 2), (out.face[1] = out.face[2] = out.face[3] = 0);
    // (Round, and up out of it on bent knees. Its angles have gone once about: a turn is taken off them.)
    if (k > 0.72) { for (const p of [out.pr, out.ch, out.hd]) p[0] -= Math.PI * 2; for (const f of [out.fL, out.fR]) f[3] -= Math.PI * 2; mixInto(out, out, under(CATCH, EASY[this.kind]), smooth((k - 0.72) / 0.28)); }
  }

  /** Her skills: arrows sent high (VOLLEY), and one long aim (HEARTSEEKER); the net is thrown as today. */
  private skill(out: KP, n: Now): string {
    const { h, now } = n, g = this.gear, s = this.s, sky = h.relic === 'volley', w = sky ? VOLLEY.windup : HEARTSEEKER.windup;
    if (h.signing || (h.relic !== 'volley' && h.relic !== 'sic')) return '';
    this.bow('hand', now), (this.stood = now);
    const to = sky && !this.xbow ? SKY : s.full, t = h.actT;
    if (t >= w) return this.loose(out, t - w, 0, to, now), sky ? 'sky' : 'seek';
    keyed(out, [[0, s.set], [0.4, sky ? s.lift : s.half], [0.95, to, 1.4]], t / w);
    if (!this.xbow) (g.string = true), (g.arrow = 'string');
    return sky ? 'sky' : 'seek';
  }
}
