/**
 * THE SPEAR RUNNER (numbers and what each is for: shared/vale/foes.ts RUNNER). From far off he lowers his spear and comes in a
 * straight line, faster and faster. The line is his attack itself (`run`): from where he is now (`ox`, `oy`), the way he is going, as
 * far as he means to go (`range`), so what is drawn, what a bot reads and what he does are one. He turns after his hero till he is
 * RUNNER.lock off (`lock`: the line is fixed from there), so a step aside late is what beats him. Then his back is to you.
 */
import { FRIENDLY, FROST, CLASS_DODGES, WEAPONS } from '../shared/tuning';
import { RUNNER } from '../shared/vale/foes';
import { shove } from './bodies';
import { attackCovers, hitHero } from './combat';
import { damage, isDead } from './damage';
import { begin } from './enemies';
import { wayTo } from './pathing';
import { count } from './score';
import type { Enemy, EnemyAttack, FightEvent, Hero } from './types';

/** Coming now, or lowering his spear to: the mark the screen's edge warns of. */
export const spearDown = (e: Pick<Enemy, 'attack'>): boolean => !!e.attack?.run && e.attack.t < e.attack.windup + e.attack.active;
/** How fast he runs `s` seconds in. */
export const paceAt = (s: number): number => Math.min(RUNNER.top, RUNNER.pace + RUNNER.gain * Math.max(0, s));

/** Is it his moment: far enough off, a clear way there, nobody else running at this hero, none of his own in front of him? He lowers his spear if so. */
export function beginRun(e: Enemy, t: Hero, d: number, others: Enemy[], now: number, ev: FightEvent[]): boolean {
  // (The first run he need not get his breath for.)
  if ((e.cooldown > 0 && e.ranAt !== undefined) || d < RUNNER.least || d > RUNNER.from || now - (e.ranAt ?? -99) < RUNNER.again || (t.z ?? 0) !== (e.z ?? 0)) return false;
  const dx = (t.x - e.x) / d, dy = (t.y - e.y) / d;
  if (e.fx * dx + e.fy * dy < 0.8) return false;
  for (const o of others) {
    if (o === e || isDead(o)) continue;
    if (spearDown(o) && o.attack!.aimed === t.id) return false;
    const px = o.x - e.x, py = o.y - e.y, along = px * dx + py * dy;
    if (along > 0 && along < RUNNER.friend && Math.abs(px * dy - py * dx) < 0.9) return false;
  }
  const way = wayTo(e, t.x, t.y, t.z ?? 0);
  if (way.x !== t.x || way.y !== t.y) return false;
  begin(e, 'charge', RUNNER.spec, t, ev);
  if (!e.attack) return false;
  Object.assign(e.attack, { run: true, range: d + RUNNER.past, seenX: t.x, seenY: t.y });
  e.ranAt = now;
  return true;
}

/** The line turned toward where his hero is going, by `most` radians at the most. */
function follow(e: Enemy, a: EnemyAttack, h: Hero, most: number, dt: number): void {
  const d = Math.hypot(h.x - e.x, h.y - e.y), lead = Math.min(d / RUNNER.top, 2) * RUNNER.lead, vx = (h.x - (a.seenX ?? h.x)) / dt, vy = (h.y - (a.seenY ?? h.y)) / dt, v = Math.hypot(vx, vy), k = v > 6 ? 0 : lead;
  (a.seenX = h.x), (a.seenY = h.y);
  const have = Math.atan2(a.dy, a.dx), diff = Math.atan2(h.y + vy * k - e.y, h.x + vx * k - e.x) - have, turn = Math.max(-most, Math.min(most, Math.atan2(Math.sin(diff), Math.cos(diff))));
  (a.dx = Math.cos(have + turn)), (a.dy = Math.sin(have + turn));
  a.range = d + RUNNER.past;
  if (d <= RUNNER.lock) a.lock = true;
}

/** Stopped hard: down and dazed. */
function crash(e: Enemy, ev: FightEvent[]): true {
  Object.assign(e, { attack: null, act: 'stunned', actT: 0, actDur: RUNNER.wall, kvx: 0, kvy: 0 });
  return ev.push({ k: 'stunned', x: e.x, y: e.y }), true;
}

/** A tick of it (`a.t` already moved on); true once he has his breath back. (Into something solid at a run: sim/enemies.ts stops him.) */
export function stepRun(e: Enemy, a: EnemyAttack, heroes: Hero[], now: number, dt: number, ev: FightEvent[], others: Enemy[]): boolean {
  const s = a.t - a.windup, h = heroes.find((x) => x.id === a.aimed && x.act !== 'down'), stand = a.windup + a.active;
  if (a.t >= stand) return (e.kvx = e.kvy = 0), a.t >= stand + a.recover;
  const went = Math.hypot(e.x - a.ox, e.y - a.oy);
  if (!h) a.lock = true;
  if (!a.lock && h) follow(e, a, h, s < 0 ? 4 * dt : RUNNER.turn * dt, dt);
  else if (s > 0) a.range -= went;
  (e.fx = a.dx), (e.fy = a.dy), (a.ox = e.x), (a.oy = e.y), (a.cx = e.x + a.dx * 0.4), (a.cy = e.y + a.dy * 0.4);
  if (s < 0) return (e.kvx = e.kvy = 0), false;
  // Shouldering something too slowly to be thrown back off it: that stops him too.
  if (a.done && s > 0.2 && went < paceAt(s) * dt * 0.3) return crash(e, ev);
  a.done = true;
  if (s >= RUNNER.longest - 0.1) a.range = 0;
  for (const q of heroes) {
    if ((a.hit ??= []).includes(q.id) || (q.z ?? 0) !== (e.z ?? 0) || !attackCovers(a, q)) continue;
    a.hit.push(q.id);
    hitHero(e, a, q, now, ev, heroes);
    if (e.attack !== a) return true;
    // Met: it carries him on a step or two, no further.
    (a.lock = true), (a.range = Math.min(a.range, RUNNER.carry));
  }
  // A friend of his in the way: both go down.
  const o = s > 0.25 ? others.find((q) => q !== e && !isDead(q) && q.act !== 'carried' && isFinite(q.weight) && (q.z ?? 0) === (e.z ?? 0) && Math.hypot(q.x - a.cx, q.y - a.cy) < q.radius + 0.25) : undefined;
  if (o) return damage(o, Math.round(a.dmg * FRIENDLY.blow), now, ev, { heavy: true, how: 'burst' }), shove(o, a.dx, a.dy, a.knock * 0.6, o.weight), crash(e, ev);
  if (a.range > 0) {
    const v = paceAt(s) * (e.chillUntil > now ? FROST.slow : 1);
    return (e.kvx = a.dx * v), (e.kvy = a.dy * v), (e.moving = true), false;
  }
  // Past you: he pulls up, his back to you. (A hero with no dodge who wasn't on the line has stepped out.)
  (a.t = stand), (e.kvx = e.kvy = 0);
  if (h && !a.hit?.includes(h.id) && !CLASS_DODGES[WEAPONS[h.weapon].cls]) ev.push({ k: 'dodge', x: h.x, y: h.y }), count(h.id, 'dodges');
  return false;
}
