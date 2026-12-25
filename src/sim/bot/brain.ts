/**
 * The bot's brain: one hero's Intent for this tick, as a plain player would give it (docs/selfplay.md). It reads
 * each floor as it shows (the room's own attacks), walks out of a striped one, blocks a red one (a Warrior or
 * Healer, facing it) or dodges it at the last moment (a Rogue, Ranger or Mage), and otherwise goes for a back or
 * an open front. Daggers tap; a sword taps, and lets a charged blow go now and then; a staff slashes, and holds
 * for its spell with both of a pair close. On Hempen's ground its ropes coming down on a friend are floors too,
 * and a friend hoisted close by is cut down (GRAB); in the Haulier's working its rails, sparks, carts and fire are
 * floors too (sim/bot/haulsee.ts). The room decides everything else.
 * Two ways in: the boss tests' plain fighter (sim/bot/bossfight.ts, the numbers tests hold it to), and with
 * `s.full` the self-play bot (client/selfplay.ts), which also uses the kit's hold, the skill carried, the class's
 * button and the belt (sim/bot/botkit.ts).
 */
import { ropeBlow } from '../hempenbook';
import { quakeShapes } from '../quakeshape';
import { sackShapes } from '../sackshape';
import { HERO, SPELL, WEAPONS, CLASS_DODGES, guardOf } from '../../shared/tuning';
import { attackCovers } from '../combat';
import { wayTo } from '../pathing';
import { doorShut } from '../doorwall';
import type { ArenaRoom } from '../room';
import { NO_INTENT, isRound, type Enemy, type EnemyAttack, type Hero, type Intent } from '../types';
import { rollsNow } from './slip';
import { blink, newEyes, sees, PLAYERS, type Eyes, type PlayerKind } from './react';
import { haulFloors, roundAbout } from './haulsee';
import { CLEAR, unstick, unstuck, wary } from './clear';
import { answerFloor, holdOver, kitPlan, presses, useKit } from './botkit';
import { openMark, roundLine, runDue } from './valesee';
import { paceAt } from '../spearrun';
import { longDraw, longLead, longOver, slipIn } from './abilsee';

/** A bot's own counters and clocks (its presses, so a tap is never lost; what it is holding). `full`: the self-play bot. */
export type Seq = { a: number; r: number; g: number; next: number; hold: number; side?: number; full?: boolean; rel?: number; sign?: number; pot?: number; relAt?: number; signAt?: number; potAt?: number; reload?: boolean; sax?: number; say?: number; px?: number; py?: number; slide?: number; stuck?: number; eyes?: Eyes; about?: number; /** Holding for the long draw; a Rogue's going to ground, till when at the most (sim/bot/abilsee.ts). */ long?: boolean; hideTill?: number };
/** `player`, `seed`: the self-play bot's eyes (sim/bot/react.ts: its reaction time, seeded by the run). */
export const newSeq = (full = false, player: PlayerKind = 'good', seed = 1): Seq => ({ a: 0, r: 0, g: 0, next: 0, hold: -1, ...(full ? { full, rel: 0, sign: 0, pot: 0, relAt: -9, signAt: -9, potAt: -9, eyes: newEyes(player, seed) } : {}) });

/** Is `h` on this attack's floor (a charge's whole lane, while it winds up and while it is run: nobody walks back under one coming)? */
export function onFloor(a: EnemyAttack, h: Hero, pad = 0.15): boolean {
  if (a.kind === 'charge' && a.t < a.windup + a.active) {
    const px = h.x - a.ox, py = h.y - a.oy, along = px * a.dx + py * a.dy, across = Math.abs(px * a.dy - py * a.dx);
    return along > -0.6 && along < a.range + 0.6 && across < a.radius + HERO.radius + pad;
  }
  // (A wider pad on a circle: the self-play bot keeps a step clear of a boss's, so a swing's lunge doesn't carry it back in.)
  if (pad > 0.15 && isRound(a.kind)) return Math.hypot(h.x - a.cx, h.y - a.cy) <= a.radius + HERO.radius + pad;
  return attackCovers(a, { ...h, x: h.x, y: h.y });
}

/** The way out of it: square off a lane or a sweep, straight out of a ring. On a lane's very middle (one that turns with you), the side set off for is kept to (`s.side`). */
function outOf(a: EnemyAttack, h: Hero, s?: Seq): [number, number] {
  if (isRound(a.kind)) {
    const dx = h.x - a.cx, dy = h.y - a.cy, l = Math.hypot(dx, dy);
    // (Dead on its middle, a circle thrown onto the spot stood on: any way out is as good, so sideways of the throw.)
    return l < 0.05 ? [a.dy, -a.dx] : [dx / l, dy / l];
  }
  const px = h.x - a.ox, py = h.y - a.oy, across = px * a.dy - py * a.dx, side = s?.side && Math.abs(across) < 0.4 ? s.side : across >= 0 ? 1 : -1;
  if (s) s.side = side;
  return [a.dy * side, -a.dx * side];
}

/** Every floor showing now: each blow wound up, a Doorkeeper's quake circles still to land, and Hempen's ropes coming down (as the blows they'll be). */
export function floors(foes: Enemy[], now: number): { e: Enemy; a: EnemyAttack }[] {
  const out: { e: Enemy; a: EnemyAttack }[] = [];
  for (const e of foes) {
    if (e.attack && e.attack.t >= (e.attack.tell ?? 0) && e.attack.t < e.attack.windup + (e.attack.kind === 'charge' && (e.boss || e.attack.run) ? e.attack.active : 0.02)) out.push({ e, a: e.attack });
    if (e.attack && e.attack.t >= (e.attack.tell ?? 0)) for (const a of [...quakeShapes(e), ...sackShapes(e)]) out.push({ e, a });
    for (const a of haulFloors(e, now)) out.push({ e, a });
    for (const r of e.boss?.ropes ?? []) {
      const a = ropeBlow(e, r);
      a.t = a.windup - (r.at - now);
      if (a.t >= (a.tell ?? 0)) out.push({ e, a });
    }
  }
  return out;
}

/** One hero's Intent this tick. */
export function think(room: ArenaRoom, h: Hero, foes: Enemy[], s: Seq): Intent {
  const now = room.time, w = WEAPONS[h.weapon], dodger = CLASS_DODGES[w.cls], blocker = guardOf(w) === 'full', full = !!s.full;
  const d = (e: Enemy) => Math.hypot(e.x - h.x, e.y - h.y);
  const i: Intent = { ...NO_INTENT, attackSeq: s.a, rollSeq: s.r, ...(full ? presses(s) : {}) };
  // Netted: struggle out, as a player mashes (sim/netter.ts); a blow taken while held keeps the net on.
  if ((h.netUntil ?? -9) > now) return { ...i, attackSeq: ++s.a };
  // The floor first: any blow showing under me. (The self-play bot fights on through the start of a wind-up.)
  // (The self-play bot keeps a step clear of a boss's circle, and round a wall: sim/bot/clear.ts.)
  // (The self-play bot sees a floor only once it has noticed it, a human's reaction time later: sim/bot/react.ts.)
  const eyes = full ? s.eyes : undefined, read = new Map<EnemyAttack, string>();
  if (eyes) blink(eyes, now);
  const shown = floors(foes, now).filter((q) => !eyes || (read.set(q.a, sees(eyes, h, q.e, q.a, now)), read.get(q.a) !== 'no')), clear = (q: { e: Enemy; a: EnemyAttack }) => full && !!q.e.boss && isRound(q.a.kind);
  // (A boss's wind-up pose, too: noticed before the bot holds off for it.)
  const posed = eyes ? foes.filter((e) => !e.attack || sees(eyes, h, e, e.attack, now, true) !== 'no') : foes;
  // (A spear runner's line is stepped off once it is fixed: sim/bot/valesee.ts.)
  const runs = new Map(shown.filter((q) => q.a.run).map((q) => [q.a, runDue(q.e, q.a, h, eyes, now)])), due = (a: EnemyAttack) => !a.run || runs.get(a) !== 'no';
  const threats = shown.filter((q) => due(q.a) && onFloor(q.a, h, clear(q) ? CLEAR : 0.15) && (!full || q.a.unblockable || !!q.e.boss || q.a.windup - q.a.t < 0.5));
  // (The self-play bot answers the one landing soonest first.)
  if (full) threats.sort((p, q) => p.a.windup - p.a.t - (q.a.windup - q.a.t));
  if (!threats.length) (s.side = 0), unstuck(s);
  for (const { e, a } of threats) {
    const left = a.run ? Math.hypot(e.x - h.x, e.y - h.y) / paceAt(a.t - a.windup) : a.windup - a.t, round = isRound(a.kind), out = round ? roundAbout(e, a, h.x, h.y, ...outOf(a, h, s)) : outOf(a, h, s);
    // (Misread: a moment's step the wrong way, then the right one.)
    const [ox, oy] = (clear({ e, a }) ? unstick(h, s, ...out) : out).map((v) => ((a.run ? runs : read).get(a) === 'wrong' ? -v : v));
    (i.ax = e.x - h.x), (i.ay = e.y - h.y);
    // The self-play bot's own answers first: the COUNTER stance, the LEAP over it, a roll out at the last moment.
    const own = full ? answerFloor(h, e, a, left, [ox, oy], s, i, now) : null;
    if (own) return own;
    if (!a.unblockable && blocker) return { ...i, block: true };
    // A dodger left it to the last moment: through it.
    if (dodger && rollsNow(h, e, a, left, w.dodge.iTo, now, eyes ? PLAYERS[eyes.kind].slip : 1) && h.act !== 'roll' && h.stamina >= w.dodge.stamina && !h.winded) return { ...i, mx: ox, my: oy, rollSeq: ++s.r };
    return { ...i, mx: ox, my: oy };
  }
  // A friend hoisted close by: cut them down.
  const hung = room.heroes.find((o) => o !== h && o.hoisted && Math.hypot(o.x - h.x, o.y - h.y) < 4);
  if (hung) {
    const dx = hung.x - h.x, dy = hung.y - h.y;
    return Math.hypot(dx, dy) <= 1.1 ? { ...i, grabSeq: ++s.g } : { ...i, mx: dx, my: dy };
  }
  // A target: anything open (staggered, its door down or swung aside), else the nearest from behind.
  const open = foes.filter((e) => !e.boss || !doorShut(e, now));
  const nearest = (open.length ? open : foes).reduce((a, b) => (d(b) < d(a) ? b : a)), tgt = (full && openMark(h, foes, kitPlan(h, nearest).reach, now)) || nearest;
  const plan = full ? kitPlan(h, tgt) : null;
  const reach = plan ? plan.reach : h.weapon === 'staff' ? 1.7 : h.weapon === 'sword' ? 1.4 : 1.05;
  let gx = tgt.x, gy = tgt.y;
  if (tgt.boss && doorShut(tgt, now)) (gx = tgt.x - tgt.fx * (tgt.radius + 0.7)), (gy = tgt.y - tgt.fy * (tgt.radius + 0.7));
  const gd = Math.hypot(gx - h.x, gy - h.y), td = d(tgt);
  // The way there as a goblin finds it (round banks, ledges, water), then round wide of its front rather than through it.
  const wp = wayTo({ x: h.x, y: h.y, radius: HERO.radius, z: h.z }, gx, gy);
  let mx = wp.x - h.x, my = wp.y - h.y;
  if (tgt.boss && doorShut(tgt, now) && ((h.x - tgt.x) * tgt.fx + (h.y - tgt.y) * tgt.fy) / (td || 1) > -0.2) (mx += -tgt.fy * 1.5), (my += tgt.fx * 1.5);
  (i.ax = tgt.x - h.x), (i.ay = tgt.y - h.y);
  if (gd > 0.35 && !(td <= reach && !(tgt.boss && doorShut(tgt, now) && ((h.x - tgt.x) * tgt.fx + (h.y - tgt.y) * tgt.fy) / (td || 1) > -0.2))) (i.mx = mx), (i.my = my);
  // A kit that shoots keeps its distance: back off from anything that gets close.
  if (plan?.ranged && td < plan.reach * 0.45) (i.mx = h.x - tgt.x), (i.my = h.y - tgt.y);
  // A shield line in front: round it (sim/bot/valesee.ts), nothing begun on the way.
  const about = full && s.hold < 0 ? roundLine(h, tgt, foes, !!plan?.ranged, i, s.about ?? 0) : null;
  s.about = about?.side ?? 0;
  if (about) return about.way;
  // Holding for a staff's spell, or a sword's charged blow (the self-play bot: till the kit's own full draw).
  if (s.hold >= 0) {
    if (s.long) Object.assign(i, longLead(tgt, td, i));
    if (full ? !(s.long ? longOver(h, foes, s, now) : holdOver(h, s, now)) : now - s.hold < (w.draw ?? 0.9) + 0.05) return { ...i, attack: true, mx: 0, my: 0 };
    (s.hold = -1), (s.long = false);
    return i;
  }
  // The valley's own: a long draw at someone far off, or a Rogue going unseen through the corn (sim/bot/abilsee.ts).
  const own = full ? longDraw(h, tgt, td, foes, s, i, now) ?? slipIn(h, tgt, td, foes, s, i, now) : null;
  if (own) return own;
  // The self-play bot: the skill carried, the class's button, the belt, a crossbow to wind (sim/bot/botkit.ts).
  const used = full ? useKit(room, h, tgt, td, foes, s, i) : null;
  if (used) return used;
  // (The self-play bot starts no blow, and goes no nearer, just outside a boss's circle or as a boss near it rises.)
  if (full && wary(h, shown, posed)) return { ...i, mx: 0, my: 0 };
  if ((plan ? plan.strike(td, now, s) : td <= reach + 0.3 && now >= s.next && h.act !== 'roll')) {
    s.a++;
    i.attackSeq = s.a;
    const both = foes.filter((e) => e.boss && d(e) < 2.6).length >= 2;
    if (plan ? plan.holds(td, s) : (h.weapon === 'staff' && both && h.stamina >= SPELL.staff) || (h.weapon === 'sword' && s.a % 5 === 0)) (s.hold = now), (i.attack = true);
    s.next = now + (plan ? plan.every : h.weapon === 'staff' ? 0.5 : h.weapon === 'sword' ? 0.4 : 0.22);
  }
  return i;
}
