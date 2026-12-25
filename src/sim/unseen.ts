/**
 * A Rogue UNSEEN (numbers: shared/skillkit.ts UNSEEN; where: shared/vale/cover.ts; Kyle, 2026-12-24). A while in cover without
 * striking or being hit, and no goblin can find them, wherever they go, till they strike or anything hits them: then they are
 * out of it as out of a Vanish (sim/rogue.ts `vanished` says both), so the first blow is an ambush. The count (`coverAt`) and
 * the state (`unseen`) are plain fields of the hero, so a friend's screen and a room handed on have them.
 *
 * Here too, whoever was after them: it goes to where it last saw them, looks about, and in the end gives up (`lost`).
 */
import { currentMap, type GameMap } from '../shared/arena';
import { UNSEEN, WEAPONS } from '../shared/tuning';
import { coverAt } from '../shared/vale/cover';
import { held, isDead, isDummy } from './damage';
import { walk } from './enemies';
import { wayTo } from './pathing';
import { loseSight } from './rogue';
import type { Bolt, Enemy, FightEvent, Hero } from './types';

const rogue = (h: Hero): boolean => WEAPONS[h.weapon].cls === 'ROGUE' && h.id !== 'squire';
/** What of them a blow takes: health (counted as what is lost, so a change of gear is no blow), and a ward over it. */
export type Life = [lost: number, ward: number];
/** Each hero's, before a tick (the room keeps it till the tick is done). */
export const lives = (heroes: readonly Hero[]): Life[] => heroes.map((h) => [h.maxHp - h.hp, h.wardHp]);

/** Skills that strike nobody: used, they do not give a Rogue away. */
const QUIET = new Set<string>(['vanish', 'smoke', 'shadow', 'ward', 'blessing', 'sanctuary', 'bell']);
/** Doing something that is, or is about to be, a blow: no count runs on through it. */
function busy(h: Hero): boolean {
  if (h.act === 'throw') return !h.signing && !QUIET.has(h.relic);
  return h.act !== 'idle' && h.act !== 'roll' ? true : !!h.pounce && h.act === 'roll';
}
/** A blow of theirs gone by that met nobody. (One that lands, a throw and a skill say so themselves: room.ts, `exposed`.) */
function missed(h: Hero): boolean {
  if (h.act !== 'attack') return h.act === 'cut' || h.act === 'slam' || h.act === 'bash';
  const w = WEAPONS[h.weapon], s = h.heavy ? w.heavy : w.combo[h.combo];
  return h.actT >= s.windup + s.active;
}

/** The count is off. (Ended as null and not as undefined, which is never sent: a friend's screen would count on.) */
const stirred = (h: Hero): void => { if (h.coverAt != null) h.coverAt = null; };
/** Seen again. */
export function exposed(h: Hero, ev: FightEvent[]): void {
  stirred(h);
  if (!h.unseen) return;
  h.unseen = null;
  ev.push({ k: 'seenagain', x: h.x, y: h.y, id: h.id });
}
/** A skill going off (sim/room.ts fire). */
export const skillShown = (h: Hero, ev: FightEvent[]): void => void (h.unseen && !QUIET.has(h.relic) && exposed(h, ev));

/** Their shots, thrown unseen: the first of them (the middle one of a fan) lands as an ambush, and they are seen. */
export function thrown(h: Hero, bolts: Bolt[], ev: FightEvent[]): void {
  if (!h.unseen || !bolts.length) return;
  bolts[bolts.length >> 1].out = true;
  exposed(h, ev);
}

/** A foe near and looking straight at them: they do not slip away under its nose. */
export const watched = (h: Hero, enemies: readonly Enemy[], now: number): boolean => enemies.some((e) => {
  if (isDead(e) || isDummy(e) || e.kind === 'nest' || e.alert === false || e.dozing || held(e, now) || (e.blindUntil ?? -9) > now || (e.smokedUntil ?? -9) > now) return false;
  const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy);
  return d - e.radius <= UNSEEN.watch && dx * e.fx + dy * e.fy > UNSEEN.eye * d;
});

function goUnseen(h: Hero, enemies: Enemy[], now: number, ev: FightEvent[]): void {
  (h.unseen = true), stirred(h);
  loseSight(h, enemies);
  for (const e of enemies) if (!isDead(e) && !isDummy(e) && e.alert !== false && e.kind !== 'nest') e.lost = { x: +h.x.toFixed(2), y: +h.y.toFixed(2), at: +now.toFixed(2) };
  ev.push({ k: 'unseen', x: h.x, y: h.y, id: h.id });
}

/** Once a tick, when everything in it has landed. `before`: `lives` at its start. */
export function stepUnseen(m: Pick<GameMap, 'vale'>, heroes: Hero[], enemies: Enemy[], before: readonly Life[], now: number, ev: FightEvent[]): void {
  heroes.forEach((h, i) => {
    if (!h.unseen && (!m.vale || !rogue(h))) return stirred(h);
    const hit = h.maxHp - h.hp > before[i][0] + 1e-6 || h.wardHp < before[i][1] || h.act === 'down' || h.act === 'hurt' || h.act === 'stun' || !!h.out;
    if (h.unseen) return void ((hit || missed(h) || !m.vale || !rogue(h)) && exposed(h, ev));
    if (hit || busy(h) || !coverAt(m, h.x, h.y)) return stirred(h);
    h.coverAt ??= +now.toFixed(2);
    if (now - h.coverAt >= UNSEEN.wait - 1e-6 && !watched(h, enemies, now)) goUnseen(h, enemies, now, ev);
  });
}

/** Its hero is unseen and it sees nobody else: to where it last saw them, looking from side to side; then it gives up and goes back to its rest. (`boss`: never.) False: nothing lost, and it stands as it would have. */
export function seek(e: Enemy, speed: number, now: number, dt: number, boss = false): boolean {
  const l = e.lost;
  if (!l || !currentMap().vale) return false;
  if (!boss && now - l.at > UNSEEN.search) return (e.lost = null), (e.alert = false), true;
  const d = Math.hypot(l.x - e.x, l.y - e.y);
  // (Each its own side of the spot, so they do not all stand on it.)
  if (d > UNSEEN.near + (e.id % 3) * 0.7 + e.radius && !e.bow) {
    const to = wayTo(e, l.x, l.y), k = Math.hypot(to.x - e.x, to.y - e.y) || 1;
    (e.fx = (to.x - e.x) / k), (e.fy = (to.y - e.y) / k);
    return walk(e, e.fx, e.fy, speed * UNSEEN.pace, dt), true;
  }
  const a = Math.atan2(l.y - e.y, l.x - e.x) + Math.sin((now - l.at) * 1.7 + e.id * 2.4) * 1.5;
  (e.fx = Math.cos(a)), (e.fy = Math.sin(a));
  return true;
}
