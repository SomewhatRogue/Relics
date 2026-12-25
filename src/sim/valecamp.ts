/**
 * A camp called from far off by a horn (sim/valehorn.ts; numbers: shared/vale/foes.ts BLOWER): every one of it gets up and comes for
 * the nearest hero, together, a leg at a time, round what is in the way. The first of them picks each leg and the rest have it from
 * him (`called`, plain data on each, so a room handed on brings it). They never doze on the way (sim/sleep.ts), and near a hero they
 * are an ordinary pack that has seen them.
 */
import { collide } from '../shared/arena';
import { BLOWER } from '../shared/vale/foes';
import { isDead } from './damage';
import { walk } from './enemies';
import { wayTo } from './pathing';
import type { Enemy, FightEvent, Hero } from './types';

const off = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
const resting = (e: Enemy) => e.alert === false && !e.called && !e.boss && !e.name && !e.task && e.raid === undefined && e.role !== 'blower';

/** The nearest pack within BLOWER.call of him whose every living one is at rest: which, and its middle. */
export function campNear(e: Enemy, all: Enemy[]): { pack: number; x: number; y: number } | null {
  const packs = new Map<number, Enemy[]>();
  for (const o of all) if (o.pack !== undefined && o.pack !== e.pack && !isDead(o)) (packs.get(o.pack) ?? packs.set(o.pack, []).get(o.pack)!).push(o);
  let best: { pack: number; x: number; y: number } | null = null, bd = BLOWER.call;
  for (const [pack, es] of [...packs].sort((a, b) => a[0] - b[0])) {
    const x = es.reduce((n, o) => n + o.x, 0) / es.length, y = es.reduce((n, o) => n + o.y, 0) / es.length, d = off(e, { x, y });
    if (d < bd && es.every(resting)) (bd = d), (best = { pack, x, y });
  }
  return best;
}

/** The horn blown: that camp is up (stepped from the next tick: sleep.ts). (It may have woken, or been killed, while he blew: then the next nearest.) */
export function rouseCamp(e: Enemy, all: Enemy[], now: number, ev: FightEvent[]): void {
  const c = campNear(e, all);
  if (!c) return;
  for (const o of all) if (o.pack === c.pack && !isDead(o)) Object.assign(o, { called: { x: o.x, y: o.y, at: 0, from: +now.toFixed(2) }, feeding: false });
  ev.push({ k: 'called', x: +c.x.toFixed(2), y: +c.y.toFixed(2) });
}

/** One of a called camp, on the way. False: there (or given up), and its turn is its own again. */
export function stepCalled(e: Enemy, heroes: Hero[], others: Enemy[], now: number, dt: number, ev: FightEvent[]): boolean {
  const c = e.called!, hs = heroes.filter((h) => h.act !== 'down' && !h.out && h.id !== 'squire' && !h.unseen), mates = others.filter((o) => o.pack === e.pack && o.called && !isDead(o));
  const t = hs.length ? hs.reduce((a, b) => (off(b, e) < off(a, e) ? b : a)) : null, d = t ? off(t, e) : Infinity;
  if (e.alert !== false || !t || now - c.from > BLOWER.tire) return (e.called = null), (e.home = { x: e.x, y: e.y }), false;
  if (d <= BLOWER.arrive) {
    for (const o of mates) Object.assign(o, { called: null, alert: true, home: { x: o.x, y: o.y }, cooldown: Math.max(o.cooldown, 0.6) });
    return ev.push({ k: 'spotted', x: e.x, y: e.y }), false;
  }
  if (mates[0] === e && (now >= c.at || off(e, c) < 2)) {
    const k = Math.min(1, BLOWER.leg / d), q = { x: e.x + (t.x - e.x) * k, y: e.y + (t.y - e.y) * k, z: 0 };
    collide(q, 0.5);
    for (const o of mates) o.called = { x: +q.x.toFixed(2), y: +q.y.toFixed(2), at: +(now + BLOWER.aim).toFixed(2), from: c.from };
  }
  const to = wayTo(e, e.called!.x, e.called!.y), l = off(e, to) || 1;
  (e.fx = (to.x - e.x) / l), (e.fy = (to.y - e.y) / l);
  walk(e, e.fx, e.fy, BLOWER.hurry, dt);
  return true;
}
