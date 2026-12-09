/**
 * A champion's signature move (numbers: shared/champions.ts CHAMPION; which champion has which: CHAMPIONS). Each is
 * a meaty sort's own blow, begun with that sort's own spec, so its floor and its wind-up are the ones a player has
 * already learned (shared/meaty.ts, meaty2.ts), a little wider or longer for the bigger body, never quicker (a Quick
 * champion's own blows quicken, sim/elite.ts; its signature move keeps the sort's wind-up):
 * - `flail`: the Swingle's striped ring round itself, then it reels SWINGLE.reel (stunned: the punish);
 * - `leap`: the Pouncer's striped circle on where you stood, flown as a Pouncer flies (sim/meaty2.ts flyPounce),
 *   then stuck POUNCER.stuck where it lands (stunned: the punish);
 * - `lane`: the Forker's red lane from its tines out, a long way off, shoving you back;
 * - `keg`: the Kegman's keg (sim/blast.ts): lit each time it has lost CHAMPION.keg.at of its health, it stands
 *   hissing KEGMAN.keg.fuse and bursts, itself and its own in the circle; and one more as it dies.
 * Called on its turn before its body's own (a BIG ONE's stomp, then a brute's or an ironhide's swing): true if it
 * took the turn. While it is coming in it only stands (`entering`).
 */
import { CHAMPION } from '../shared/champions';
import { FORKER, POUNCER, SWINGLE } from '../shared/tuning';
import { lightFuse } from './blast';
import { isDead } from './damage';
import { begin } from './enemies';
import { tinesFrom } from './meaty';
import type { Enemy, FightEvent, Hero } from './types';

/** Come in and holding its beat: it stands, turned to the nearest hero. */
export const entering = (e: Enemy, now: number) => !!e.champ && now < e.champ.enter;

const reel = (e: Enemy, secs: number, ev: FightEvent[]) => (Object.assign(e, { act: 'stunned', actT: 0, actDur: secs, kvx: 0, kvy: 0 }), ev.push({ k: 'stunned', x: e.x, y: e.y }), true);

export function champMove(e: Enemy, t: Hero, d: number, level: boolean, facing: number, now: number, ev: FightEvent[]): boolean {
  const c = e.champ!, ready = level && e.cooldown <= 0;
  if (c.id === 'flail') {
    const F = CHAMPION.flail;
    if (e.spinAt !== undefined && e.spinAt > (e.reelAt ?? -99)) return (e.reelAt = now), reel(e, SWINGLE.reel, ev);
    if (!ready || d > F.from + e.radius || now - (e.spinAt ?? -99) < F.every) return false;
    begin(e, 'slam', { ...SWINGLE.spin, radius: (SWINGLE.spin.radius ?? 0) + F.wider }, t, ev);
    if (!e.attack) return false;
    // Round itself, whichever way it faces. (Its body's stomp is this ring's poor cousin: it keeps to the flail.)
    Object.assign(e.attack, { cx: e.x, cy: e.y, champ: 'flail', windup: SWINGLE.spin.windup });
    e.spinAt = e.stompAt = now;
    return true;
  }
  if (c.id === 'leap') {
    const L = CHAMPION.leap;
    if (e.leapAt !== undefined && e.leapAt > (e.stuckAt ?? -99)) return (e.stuckAt = now), reel(e, POUNCER.stuck, ev);
    if (!ready || d < L.near || d > L.from || facing <= 0.85 || now - (e.leapAt ?? -99) < L.every) return false;
    begin(e, 'slam', { ...POUNCER.leap, radius: (POUNCER.leap.radius ?? 0) + L.wider }, t, ev);
    if (!e.attack) return false;
    // Where you stand now, locked: the circle never moves.
    Object.assign(e.attack, { cx: t.x, cy: t.y, champ: 'leap', windup: POUNCER.leap.windup });
    e.leapAt = now;
    return true;
  }
  if (c.id === 'lane') {
    const N = CHAMPION.lane;
    if (!ready || d < N.inner || d > N.reach || facing <= 0.85 || now - (c.at ?? -99) < N.every) return false;
    begin(e, 'stab', { ...FORKER.jab, range: (FORKER.jab.range ?? 0) + N.longer }, t, ev);
    const a = e.attack;
    if (!a) return false;
    // The lane starts at the tines.
    Object.assign(a, { ox: a.ox + a.dx * tinesFrom(), oy: a.oy + a.dy * tinesFrom(), champ: 'lane', windup: FORKER.jab.windup });
    c.at = +now.toFixed(3);
    return true;
  }
  return keg(e, now, ev);
}

/** The keg champion: the last keg's burst done with and rested, the next is on its back; lit when it has lost its share. */
function keg(e: Enemy, now: number, ev: FightEvent[]): boolean {
  const c = e.champ!, K = CHAMPION.keg, lit = c.kegs ?? 0;
  if (e.blast?.done && now >= e.blast.at + K.rest) e.blast = undefined;
  if (e.blast || lit >= K.kegs || isDead(e) || 1 - e.hp / e.maxHp < K.at * (lit + 1)) return false;
  c.kegs = lit + 1;
  lightFuse(e, 'keg', now, ev);
  return true;
}

/** A keg champion's last keg, as it dies (sim/blast.ts asks): any burst before it is cleared away first, once. */
export function lastKeg(e: Enemy): boolean {
  const c = e.champ;
  if (c?.id !== 'keg' || !isDead(e)) return false;
  if (e.blast?.done && !c.last) e.blast = undefined;
  c.last = true;
  return !e.blast;
}
