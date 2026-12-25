/**
 * THE HORN BLOWER (numbers: shared/vale/foes.ts BLOWER). He keeps far off, on a rise if there is one, and lifts his horn: a call like
 * the elite Hornblower's (`e.call`, drawn by the same hands), but any hit stops it, and what it brings is the nearest camp still
 * asleep, which gets up and comes (sim/valecamp.ts). He runs from whoever comes near. One call answered is all he has.
 * Nothing here rolls: where he stands and who he wakes follow from the ground and who is where.
 */
import { collide, currentMap } from '../shared/arena';
import { BLOWER, inPicture } from '../shared/vale/foes';
import { reliefAt } from '../shared/vale/relief';
import { held, isDead } from './damage';
import { walk } from './enemies';
import { wayTo } from './pathing';
import { campNear, rouseCamp } from './valecamp';
import type { Enemy, FightEvent, Hero } from './types';

type P = { x: number; y: number };
export const afield = (heroes: Hero[]) => heroes.filter((h) => h.act !== 'down' && !h.out && h.id !== 'squire' && !h.unseen);
const off = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const least = (p: P, hs: Hero[]) => Math.min(...hs.map((h) => off(p, h)));
/** Where a body put at `p` would stand, or null if something is there. */
function open(p: P): P | null {
  const m = currentMap(), q = { ...p, z: 0 };
  if (p.x < 1.5 || p.y < 1.5 || p.x > m.w - 1.5 || p.y > m.h - 1.5) return null;
  collide(q, 0.4);
  return off(q, p) < 0.1 ? p : null;
}
const height = (p: P) => { const m = currentMap(); return m.vale ? reliefAt(m.vale, m.w, m.h, p.x, p.y) : 0; };

/** The highest open ground round him that is as far from every hero as he likes and no further, where they can see him if it can be; where he is, if nothing is better. */
function rise(e: Enemy, hs: Hero[]): P {
  // (Not so far over their heads that he is up behind the bars at the top of a phone's screen.)
  const over = height(hs.reduce((a, b) => (off(b, e) < off(a, e) ? b : a))) + BLOWER.over;
  const worth = (p: P) => height(p) - Math.max(0, height(p) - over) * 2 + (hs.some((h) => inPicture(h, p, 0.7)) ? BLOWER.shown : 0);
  let best: P = { x: e.x, y: e.y }, score = least(e, hs) <= BLOWER.far ? worth(e) : -99;
  for (const r of [BLOWER.look * 0.5, BLOWER.look]) for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, p = open({ x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r });
    if (!p) continue;
    const d = least(p, hs), s = d < BLOWER.keep + 1 ? -99 : worth(p) - r * 0.08 - Math.max(0, d - BLOWER.far) * 2;
    if (s > score + 0.2) (score = s), (best = p);
  }
  return best;
}

/** Away: of eight ways, the open one that puts most ground between him and whoever is nearest. */
function flee(e: Enemy, hs: Hero[], k: number, dt: number): void {
  let bx = 0, by = 0, score = -Infinity;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), p = open({ x: e.x + x * 1.6, y: e.y + y * 1.6 });
    if (!p) continue;
    const s = least(p, hs) + (x * e.fx + y * e.fy) * 0.4;
    if (s > score) (score = s), (bx = x), (by = y);
  }
  if (!bx && !by) return;
  (e.fx = bx), (e.fy = by);
  walk(e, bx, by, k, dt);
}

/** His turn. False: he fights as any small goblin does (cornered, or with nobody left to call). */
export function stepBlower(e: Enemy, heroes: Hero[], all: Enemy[], slow: number, now: number, dt: number, ev: FightEvent[]): boolean {
  const hs = afield(heroes);
  if (e.call?.blown || e.horn?.done || !hs.length) return false;
  const s = (e.horn ??= { next: +(now + BLOWER.first).toFixed(2), look: 0, x: e.x, y: e.y }), d = least(e, hs);
  if (d < 1.7) return false;
  if (d < BLOWER.keep) return flee(e, hs, BLOWER.pace * slow, dt), true;
  if (now >= s.look) Object.assign(s, rise(e, hs), { look: +(now + BLOWER.every).toFixed(2) });
  const there = off(e, s) < 0.7;
  // (On his rise, or tired of making for it.)
  if (now >= s.next && (there || now >= s.next + 3)) {
    const c = campNear(e, all);
    if (!c) return (s.done = true), false;
    const until = +(now + BLOWER.lift).toFixed(3);
    (e.call = { at: now, until, x: +c.x.toFixed(2), y: +c.y.toFixed(2) }), (s.next = until + BLOWER.again);
    ev.push({ k: 'horn', x: e.x, y: e.y });
    return true;
  }
  const t = hs.reduce((a, b) => (off(b, e) < off(a, e) ? b : a)), to = there ? t : wayTo(e, s.x, s.y), l = off(e, to) || 1;
  (e.fx = (to.x - e.x) / l), (e.fy = (to.y - e.y) / l);
  if (!there) walk(e, e.fx, e.fy, BLOWER.pace * slow, dt);
  return true;
}

/** Once a tick, after they have moved: a horn up is stopped by any hit (or his death, a stun, a net), or it is blown and the camp gets up. */
export function stepHorns(enemies: Enemy[], all: Enemy[], now: number, ev: FightEvent[]): void {
  for (const e of enemies) {
    const c = e.role === 'blower' ? e.call : undefined;
    if (!c || c.cut || c.blown) continue;
    if (isDead(e) || held(e, now) || e.act === 'flinch' || e.hitAt > c.at) (c.cut = true), ev.push({ k: 'horncut', x: e.x, y: e.y });
    else if (now >= c.until - 1e-6) (c.blown = true), rouseCamp(e, all, now, ev);
  }
}
