/**
 * What the self-play bot does with the kit in hand and the skill carried (sim/bot/brain.ts asks; docs/selfplay.md).
 * - The kit: where it stands, how often it taps, when it holds (to the kit's own full draw, let go on the flash),
 *   a bow or wand kept at range, a crossbow wound when empty. The claws (`rapier`) slash, and pounce on anything
 *   a few tiles off or on one (not a boss) at full bleed stacks (to burst them: RUPTURE).
 * - The skill: the Warrior's LEAP (id `horn`) onto a goblin a few tiles off, or up and over a striped floor;
 *   the COUNTER stance (id `stamp`) planted just before a blow lands from the front; every other skill pressed
 *   when it is ready and a goblin is inside its reach.
 * - The class's button (a Healer's MEND when hurt, a Ranger's MARK) and the belt (a drink under 40% health).
 * Nothing here decides anything: it all goes to the room as an Intent.
 */
import { CHARGE, CLASS_DODGES, COUNTER, WARRIOR_LEAP, WEAPONS } from '../../shared/tuning';
import { CLAWS } from '../../shared/claws';
import { RELICS } from '../../shared/magic';
import { chargeFull } from '../hero';
import type { ArenaRoom } from '../room';
import type { Enemy, EnemyAttack, Hero, Intent } from '../types';
import { rollsNow } from './slip';
import { PLAYERS } from './react';
import type { Seq } from './brain';
import { openReach } from './valesee';

/** The bot's presses so far, as the counters an Intent carries. */
export const presses = (s: Seq): Partial<Intent> => ({ grabSeq: s.g, relicSeq: s.rel ?? 0, signSeq: s.sign ?? 0, potionSeq: s.pot ?? 0, reload: !!s.reload, sax: s.sax ?? 0, say: s.say ?? 0 });

/** The skill in hand, if it is the class's own and ready now. */
const ready = (h: Hero, now: number) => (h.relic && h.relic === h.relics[0] && now >= (h.relicReady[h.relic] ?? 0) && h.act !== 'down' ? h.relic : '');
/** Press the skill (once a quarter second at most: a press made mid-swing is lost, so it is made again). */
function pressSkill(s: Seq, i: Intent, now: number, aim?: { sax: number; say: number }): Intent {
  if (now - (s.relAt ?? -9) >= 0.25) (s.rel = (s.rel ?? 0) + 1), (s.relAt = now), (s.sax = aim?.sax ?? 0), (s.say = aim?.say ?? 0);
  return { ...i, mx: 0, my: 0, relicSeq: s.rel ?? 0, sax: s.sax ?? 0, say: s.say ?? 0 };
}

/** How a kit is fought with: where to stand, how often to tap, when a tap becomes a hold. */
export interface KitPlan { reach: number; every: number; ranged: boolean; strike: (td: number, now: number, s: Seq) => boolean; holds: (td: number, s: Seq) => boolean }
/** Every how many presses a kit holds (0: never; 1: always). The spear's hold throws it, which leaves the hand empty. */
const HOLD_EVERY: Record<string, number> = { sword: 5, greatsword: 3, spear: 0, daggers: 6, rapier: 5, poisoner: 4, spellblade: 4, staff: 3, wand: 3, mace: 4, censer: 4, flail: 3, longbow: 1, shortbow: 1, crossbow: 1 };

export function kitPlan(h: Hero, tgt: Enemy): KitPlan {
  const w = WEAPONS[h.weapon], c = w.combo[0], ranged = w.cls === 'RANGER' || !!c.shot, claws = !!w.heavy.pounce;
  const reach = ranged ? openReach(h, Math.min(6, w.heavy.range * 0.6)) : Math.max(0.95, c.range * 0.75 + tgt.radius * 0.6);
  const every = c.windup + c.active + c.recover + 0.05, n = HOLD_EVERY[h.weapon] ?? 4;
  // (The claws begin their pounce from a few tiles off; everything else strikes from where it stands.)
  const far = (td: number) => claws && td > reach + 0.6 && td <= 4.6 + tgt.radius;
  return {
    reach, every, ranged,
    strike: (td, now, s) => h.act !== 'roll' && h.act !== 'charge' && now >= s.next && (td <= reach + 0.3 || far(td)),
    holds: (td, s) => far(td) || (claws && !tgt.boss && (tgt.bleedStacks ?? 0) >= CLAWS.bleed.most) || (n > 0 && s.a % n === 0 && !h.xbowEmpty),
  };
}

/** A hold is over: the draw is full (let go on the flash), or it never began. */
export function holdOver(h: Hero, s: Seq, now: number): boolean {
  const full = chargeFull(WEAPONS[h.weapon], h);
  if (h.act === 'charge') return h.actT + CHARGE.start >= full + 0.02;
  return now - s.hold > CHARGE.start + 0.3;
}

/** A floor under the bot, `left` seconds from landing: its own answer, or null for the plain one (block, dodge, walk out). */
export function answerFloor(h: Hero, e: Enemy, a: EnemyAttack, left: number, out: [number, number], s: Seq, i: Intent, now: number): Intent | null {
  const r = ready(h, now), w = WEAPONS[h.weapon], melee = a.kind !== 'shot' && a.kind !== 'hex' && a.kind !== 'spit';
  // COUNTER: the shield planted just before a blow lands (a striped one too), facing the one who throws it.
  if (r === 'stamp' && melee && left <= COUNTER.windup + 0.3 && left > 0.03 && h.act !== 'bash') return pressSkill(s, i, now);
  if (h.stance) return { ...i, mx: 0, my: 0 };
  // LEAP: up and over a striped floor, onto the one who laid it.
  if (r === 'horn' && a.unblockable && left <= WARRIOR_LEAP.air && left > WARRIOR_LEAP.windup + 0.04) return pressSkill(s, i, now, { sax: e.x - h.x, say: e.y - h.y });
  // A dodger at the last moment: through it, a Ranger's jump aimed the way out.
  // (With a human's timing error: sim/bot/slip.ts.)
  if (CLASS_DODGES[w.cls] && rollsNow(h, e, a, left, w.dodge.iTo, now, s.eyes ? PLAYERS[s.eyes.kind].slip : 1) && h.act !== 'roll' && h.stamina >= w.dodge.stamina && !h.winded) return { ...i, mx: out[0], my: out[1], rdx: out[0], rdy: out[1], rollSeq: ++s.r };
  return null;
}

/** Between blows: the skill, the class's button, the belt, the crossbow's winding. An Intent if one of them is pressed. */
export function useKit(room: ArenaRoom, h: Hero, tgt: Enemy, td: number, foes: Enemy[], s: Seq, i: Intent): Intent | null {
  const now = room.time, w = WEAPONS[h.weapon], r = ready(h, now), aim = { sax: tgt.x - h.x, say: tgt.y - h.y };
  // A drink under 40% health (once every two seconds at most).
  if (h.hp < h.maxHp * 0.4 && h.belt.length && now >= h.potionReady && now - (s.potAt ?? -9) > 2) (s.pot = (s.pot ?? 0) + 1), (s.potAt = now), (i.potionSeq = s.pot);
  // The class's button: MEND when hurt, MARK on what is being fought.
  const sign = w.cls === 'HEALER' ? h.hp < h.maxHp * 0.6 : w.cls === 'RANGER' ? td < 9 : false;
  if (sign && now >= (h.signReady ?? 0) && now - (s.signAt ?? -9) > 1.5) (s.sign = (s.sign ?? 0) + 1), (s.signAt = now), (i.signSeq = s.sign);
  // An empty crossbow: RELOAD held till it is wound.
  s.reload = !!w.reloads && !!h.xbowEmpty;
  if (s.reload) return { ...i, reload: true, mx: 0, my: 0 };
  if (!r || h.act === 'attack' || h.act === 'charge' || h.act === 'roll') return null;
  // LEAP: onto a goblin a few tiles off (never wasted on one already underfoot unless a crowd is).
  if (r === 'horn') {
    const crowd = foes.filter((e) => Math.hypot(e.x - tgt.x, e.y - tgt.y) <= WARRIOR_LEAP.radius).length;
    return (td >= WARRIOR_LEAP.min + 0.3 && td <= WARRIOR_LEAP.max) || (crowd >= 3 && td <= WARRIOR_LEAP.max) ? pressSkill(s, i, now, aim) : null;
  }
  // COUNTER waits for a blow (answerFloor).
  if (r === 'stamp') return null;
  // Everything else: pressed when a goblin is inside its reach (a ring skill: inside the ring).
  const range = (RELICS as Record<string, { range?: number }>)[r]?.range ?? 2.4;
  const near = r === 'firering' || r === 'light' || r === 'vanish' || r === 'knives' ? 2.2 : r === 'sanctuary' ? 3 : range * 0.85;
  if (r === 'sanctuary' && h.hp > h.maxHp * 0.7) return null;
  return td <= near + tgt.radius ? pressSkill(s, i, now) : null;
}
