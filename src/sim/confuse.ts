/**
 * Blind is confusion, not a stun (docs/design/teeth.md item 14; numbers shared/ranger.ts BLIND). A blinded
 * goblin or boss keeps fighting, but wildly: it goes for whatever is nearest, hero or goblin, its aim thrown
 * off by a seeded angle (rolled again every `BLIND.turn` s) and its steps veering. The blow is begun at a
 * stand-in (`decoy`) where it thinks the one it heard stands, so the red floor is laid where the blow truly
 * lands; the room then lands it on heroes and goblins alike (`wildHits`). THE LISTENER is blind already.
 *
 * The rule against chains: a blind lands only when the last one has run out and `BLIND.rest` s more have
 * passed (`bossRest` for a boss), from any hero. So a goblin is never confused more than its blind's time in
 * any stretch of time plus rest; a second blind inside that is shrugged off.
 */
import { BLIND } from '../shared/tuning';
import type { Rng } from '../shared/rng';
import { damage, isDead } from './damage';
import { shove } from './bodies';
import type { Enemy, EnemyAttack, FightEvent, Hero } from './types';

/** The stand-in a blinded blow is aimed at: never a real hero's id. */
export const WILD = 'wild';

export const blinded = (e: Enemy, now: number) => (e.blindUntil ?? -9) > now;

const big = (e: Enemy) => !!e.boss || e.kind === 'butcher' || !!e.champ || !!e.big;

/** Blinded by hero `by` (any blinding: the longbow's perfect arrow, the Healer's light). `base` its time. */
export function blind(e: Enemy, by: string, now: number, ev: FightEvent[], base = BLIND.time): void {
  if (isDead(e) || e.kind === 'nest' || e.act === 'carried' || e.variant === 'blind') return;
  // THE LISTENER is blind already: nothing happens, and the screen says so (shared/bosswords.ts LISTEN_BLIND).
  if (e.boss?.who === 'listener') return void ev.push({ k: 'listenblind', x: e.x, y: e.y });
  // Still confused, or not long over it: shrugged off (the rule above).
  if (now < (e.blindFree ?? -9)) return void ev.push({ k: 'shrug', x: e.x, y: e.y });
  const t = e.boss ? BLIND.boss : base * (big(e) ? BLIND.big : 1);
  e.blindUntil = now + t;
  e.blindFree = e.blindUntil + (e.boss ? BLIND.bossRest : BLIND.rest);
  e.blindRoll = -9;
  e.lastBy = by;
  ev.push({ k: 'blinded', x: e.x, y: e.y });
}

/** What a blinded `e` goes for: the nearest hero or goblin on its level (a boss always finds a hero, and goes
 *  for its partner only when it is closer and within `bossNear`). */
function nearestAny(e: Enemy, heroes: Hero[], others: Enemy[]): { x: number; y: number; z?: number } | null {
  let best: { x: number; y: number; z?: number } | null = null, bd = e.boss ? Infinity : BLIND.near;
  const z = e.z ?? 0;
  for (const h of heroes) {
    const d = Math.hypot(h.x - e.x, h.y - e.y);
    if (h.act !== 'down' && (h.z ?? 0) === z && d < bd) (bd = d), (best = h);
  }
  for (const o of others) {
    const d = Math.hypot(o.x - e.x, o.y - e.y);
    if (o !== e && !isDead(o) && o.kind !== 'nest' && o.kind !== 'dummy' && o.kind !== 'swingDummy' && o.act !== 'carried' && (o.z ?? 0) === z && d < Math.min(bd, e.boss ? BLIND.bossNear : BLIND.near)) (bd = d), (best = o);
  }
  return best;
}

/**
 * A blinded goblin's stand-in hero this tick: where it thinks the nearest one stands, turned off by its
 * skew. Null when there's nobody near (it gropes about: sim/rangershots.ts stumble).
 */
export function decoy(e: Enemy, heroes: Hero[], others: Enemy[], rng: Rng, now: number): Hero | null {
  const c = nearestAny(e, heroes, others), base = heroes[0];
  if (!c || !base) return null;
  if (now >= (e.blindRoll ?? -9)) {
    const most = ((e.boss ? BLIND.bossSkew : BLIND.skew) * Math.PI) / 180;
    e.blindSkew = (rng.next() * 2 - 1) * most;
    e.blindRoll = now + BLIND.turn;
  }
  const a = e.blindSkew ?? 0, dx = c.x - e.x, dy = c.y - e.y, co = Math.cos(a), si = Math.sin(a);
  const x = e.x + dx * co - dy * si, y = e.y + dx * si + dy * co;
  return { ...base, id: WILD, x, y, z: c.z ?? 0, act: 'idle', blocking: false, moving: false, sneaking: false, hp: Math.max(1, base.hp) };
}

/** A blow begun blind lands on goblins under it too, as a hero's would (a keg man killed drops his keg; a flinch cuts a horn short). */
export function wildHits(e: Enemy, a: EnemyAttack, others: Enemy[], now: number, ev: FightEvent[], cover: (a: EnemyAttack, o: Enemy) => boolean): void {
  if (a.aimed !== WILD) return;
  for (const o of others) {
    if (o === e || isDead(o) || (o.z ?? 0) !== (e.z ?? 0) || (a.hit ??= []).includes('g' + o.id) || !cover(a, o)) continue;
    a.hit.push('g' + o.id);
    const dx = o.x - e.x, dy = o.y - e.y, l = Math.hypot(dx, dy) || 1;
    o.lastBy = e.lastBy;
    // (A boss's blow on its partner goes round the door: they know where each other's doors are.)
    if (damage(o, Math.round(a.dmg * (e.boss && o.boss ? BLIND.bossFoe : BLIND.foe)), now, ev, { heavy: true, flinch: BLIND.flinch, dx: dx / l, dy: dy / l, how: o.boss ? 'burst' : undefined })) continue;
    shove(o, dx / l, dy / l, a.knock * 0.5, o.weight);
  }
}
