/**
 * What the weapon in hand reaches, and how its shot goes there, for the mark (docs/design/aiming.md, rule 4: "whether you
 * can reach them must never be a guess"). Read off the room's own numbers (the kit, the gear, shared/vale/reach.ts, the
 * spellbook), so the ring says what the room will do. tests/aimreach.test.ts shoots every kit at the edge of it. Pure.
 */
import { CLAWS } from '../shared/claws';
import { CHAIN_BOLT, COLD_BLAST, DASH, FIREBALL, FIREBOLT, HOOK, ICE_DOME, ICICLES, JAVELIN, LUNGE, NET, SHATTER_BLOW, SKY_STRIKE, SPEAR_CHAIN, STREAM, WEAPONS, type RelicId, type Swing } from '../shared/tuning';
import { reachOf } from '../shared/vale/reach';
import { LONG_DRAW } from '../shared/ranger';
import type { GameMap } from '../shared/arena';
import { castElement } from '../sim/channel';
import { statsOf } from '../sim/gearstats';
import { sighted } from '../sim/longdraw';
import type { Hero } from '../sim/types';

/** One way of hitting: how far from your hero's middle to a foe's edge, how fast it flies (0: it is there at once), and how long after the press or the let-go it leaves (or falls). */
export interface Way { reach: number; speed: number; wait: number; shot: boolean }
/** `main`: the one the mark speaks for till you draw. `close`: nearer than this (to a foe's edge) the draw lands softly. `look`: how far off a foe is worth marking. */
export interface Arms { tap: Way; hold: Way; main: 'tap' | 'hold'; close: number; look: number }
export type Reads = 'in' | 'far' | 'close';

/** A shot leaves half a tile ahead of you and is this wide (sim/bolts.ts); the ring opens this much short of its very end, as who it is at moves while it flies (`STEP`, for a blade: a step back). */
const LEAVES = 0.5, WIDE = 0.14, SURE = 0.3, STEP = 0.15;
/** Melee looks out this far (tiles); a shot to its reach times and plus these. */
const MELEE_LOOK = 6, LOOK = { times: 1.12, plus: 1 };
/** A hold reaching this many times as far as the tap is what the kit is for at a distance; one a little longer is only a bigger swing. */
const LONGER = 2;
/** Past its reach by this much before the ring opens, and back inside by as much before it shuts: no flicker on the line. */
const SLACK = 0.25;

const blow = (s: Swing, more: number): Way => ({ reach: s.range * (1 + more) + s.lunge * 0.8 - STEP, speed: 0, wait: s.windup, shot: false });
const flies = (s: Swing, far: number, k = 1, burst = 0): Way => ({ reach: LEAVES + s.range * far + WIDE + s.lunge + burst - SURE, speed: (s.speed ?? 20) * k, wait: s.windup, shot: true });
const there = (reach: number, wait: number, shot = true): Way => ({ reach, speed: 0, wait, shot });

function tapOf(h: Hero, far: number, more: number): Way {
  const s = WEAPONS[h.weapon].combo[0], el = WEAPONS[h.weapon].cls === 'MAGE' ? castElement(h) : '';
  if (!s.shot) return blow(s, more);
  return el === 'storm' ? there(STREAM.reach, s.windup, false) : flies(s, far, el === 'frost' ? ICICLES.speed : 1);
}

function holdOf(h: Hero, far: number, more: number): Way {
  const w = WEAPONS[h.weapon], s = w.heavy, el = w.cls === 'MAGE' ? castElement(h) : '';
  if (s.chain) return { reach: SPEAR_CHAIN.range + 0.4 + HOOK.catch, speed: HOOK.speed, wait: s.windup, shot: true };
  if (s.pounce) return there(CLAWS.pounce.range, s.windup, false);
  if (h.weapon === 'wand' && s.spell) return el === 'frost' ? there(COLD_BLAST.range, s.windup, false) : el === 'storm' ? there(CHAIN_BOLT.range - 0.4, s.windup, false) : flies(s, far, FIREBOLT.speed, FIREBOLT.burst);
  if (h.weapon === 'staff' && s.spell) return el === 'frost' ? there(ICE_DOME.r + ICE_DOME.edge - 0.34, s.windup, false) : el === 'storm' ? there(SKY_STRIKE.range + SKY_STRIKE.snap, s.windup + SKY_STRIKE.delay) : flies(s, far, FIREBALL.speed, FIREBALL.burst);
  if (s.spell) return there(el === 'frost' ? SHATTER_BLOW.r : (el === 'storm' ? DASH.len : LUNGE.len) + LUNGE.reach, s.windup, false);
  if (s.shot === 'smite') return there(s.range * far + (s.burst ?? 0), s.windup + (s.delay ?? 0.35));
  return s.shot ? flies(s, far) : blow(s, more);
}

/** What `h` has in hand on this map. */
export function armsOf(m: Pick<GameMap, 'vale'>, h: Hero): Arms {
  const r = reachOf(m, h.weapon), more = statsOf(h).reach, far = r.reach * (1 + more), tap = tapOf(h, far, more), long = sighted(h) || !!h.far, hold = long ? flies(WEAPONS[h.weapon].heavy, far * LONG_DRAW.reach, LONG_DRAW.speed) : holdOf(h, far, more);
  const main = !WEAPONS[h.weapon].combo[0].shot && hold.reach > tap.reach * LONGER ? 'hold' : 'tap', most = Math.max(tap.reach, hold.reach);
  return { tap, hold, main, close: r.near < r.far * 0.8 ? r.at + LEAVES + WIDE : 0, look: most > MELEE_LOOK ? most * LOOK.times + LOOK.plus : MELEE_LOOK };
}

/** The way that counts now: the hold while you draw, else the kit's main one. */
/** `unseen`: a Rogue nobody can see, whose tap would give them away: the ring speaks for the tap till they draw. */
export const wayNow = (a: Arms, drawing: boolean, unseen = false): Way => (drawing ? a.hold : unseen ? a.tap : a[a.main]);

/** What the ring says of a foe `d` tiles off whose body is `r` round; `was`: what it said last. */
export function readsAt(a: Arms, d: number, r: number, drawing: boolean, was?: Reads, unseen = false): Reads {
  const w = wayNow(a, drawing, unseen), edge = d - r;
  if (a.close && w === a.hold && edge < a.close + (was === 'close' ? SLACK : was ? -SLACK : 0)) return 'close';
  return edge <= w.reach + (was === 'in' ? SLACK : was === 'far' ? -SLACK : 0) ? 'in' : 'far';
}

/** Skills thrown at a foe, for leading them: the rest are for friends, for yourself, or find their own. */
export const THROWN: Partial<Record<RelicId, Way>> = {
  javelin: { reach: JAVELIN.range, speed: JAVELIN.speed, wait: JAVELIN.windup, shot: true }, hook: { reach: HOOK.range, speed: HOOK.speed, wait: HOOK.windup, shot: true }, net: { reach: NET.range, speed: NET.speed, wait: NET.windup, shot: true },
};
/** Skills meant for a friend or the ground by one: a foe's mark never turns them (the room picks who, as on any phone). */
export const FRIENDLY = new Set<RelicId>(['blessing', 'ward', 'sanctuary', 'chain', 'light']);
/** Skills the room aims better than a mark would, when you have not locked on. */
export const ROOMS_OWN = new Set<RelicId>(['horn', 'bash', 'stamp', 'smoke', 'vanish']);
