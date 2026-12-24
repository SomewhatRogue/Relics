/**
 * THE SPEAR RUNNER (numbers and what each is for: shared/vale/foes.ts RUNNER). From far off he lowers his spear and comes in a
 * straight line, faster and faster. The line is his attack itself (`run`): from where he is now (`ox`, `oy`), the way he is going, as
 * far as he means to go (`range`), so what is drawn, what a bot reads and what he does are one. He turns after his hero till he is
 * RUNNER.lock off (`lock`: the line is fixed from there), so a step aside late is what beats him. Then his back is to you.
 */
import { collide } from '../shared/arena';
import { FRIENDLY, FROST, CLASS_DODGES, SCRAPPER, WEAPONS } from '../shared/tuning';
import { RUNNER, inPicture } from '../shared/vale/foes';
import { shove } from './bodies';
import { attackCovers, hitHero } from './combat';
import { damage, held, isDead } from './damage';
import { begin, walk } from './enemies';
import { wayTo } from './pathing';
import { count } from './score';
import type { Enemy, EnemyAttack, FightEvent, Hero } from './types';

/** Coming now, or lowering his spear to: the mark the screen's edge warns of. */
export const spearDown = (e: Pick<Enemy, 'attack'>): boolean => !!e.attack?.run && e.attack.t < e.attack.windup + e.attack.active;
/** How fast he runs `s` seconds in. */
export const paceAt = (s: number): number => Math.min(RUNNER.top, RUNNER.pace + RUNNER.gain * Math.max(0, s));

/** The runs under way this tick (the room asks before its goblins move). */
let runs: Enemy[] = [];
export const noteRuns = (enemies: Enemy[]): void => void (runs = enemies.filter((e) => spearDown(e) && !isDead(e)));
/** A friend of his in his way steps out of it (true: it has), unless it is busy with a hero `d` off. */
export function standAside(e: Enemy, d: number, dt: number): boolean {
  if (!runs.length || d <= RUNNER.aside || e.act !== 'chase') return false;
  for (const r of runs) {
    const a = r.attack;
    if (r === e || !a?.run || (r.z ?? 0) !== (e.z ?? 0)) continue;
    const px = e.x - a.ox, py = e.y - a.oy, along = px * a.dx + py * a.dy, across = px * a.dy - py * a.dx, s = across >= 0 ? 1 : -1;
    if (along < 0 || along > a.range || Math.abs(across) > a.radius + e.radius + 0.5) continue;
    return walk(e, a.dy * s, -a.dx * s, SCRAPPER.speed * 1.3, dt), true;
  }
  return false;
}

/** His turn before a run: with room for one he turns to his hero and comes on slowly till his moment, then lowers his spear. False: too near, out of their picture, or he has run lately, and he fights as any spear goblin does. */
export function stepRunner(e: Enemy, t: Hero, d: number, others: Enemy[], now: number, dt: number, ev: FightEvent[]): boolean {
  if (d < RUNNER.least || now - (e.ranAt ?? -99) < RUNNER.again || (t.z ?? 0) !== (e.z ?? 0) || !inPicture(t, e)) return false;
  const to = wayTo(e, t.x, t.y, t.z ?? 0), l = Math.hypot(to.x - e.x, to.y - e.y) || 1, have = Math.atan2(e.fy, e.fx), diff = Math.atan2(to.y - e.y, to.x - e.x) - have, turn = Math.max(-5 * dt, Math.min(5 * dt, Math.atan2(Math.sin(diff), Math.cos(diff))));
  (e.fx = Math.cos(have + turn)), (e.fy = Math.sin(have + turn));
  if (to.x === t.x && to.y === t.y && beginRun(e, t, d, others, now, ev)) return true;
  walk(e, (to.x - e.x) / l, (to.y - e.y) / l, RUNNER.wait * (d > RUNNER.from ? 2 : 1), dt);
  return true;
}

/** Is it his moment (the way is clear): near enough, facing them, nobody else running at this hero, none of his own in front of him? */
function beginRun(e: Enemy, t: Hero, d: number, others: Enemy[], now: number, ev: FightEvent[]): boolean {
  const dx = (t.x - e.x) / d, dy = (t.y - e.y) / d;
  // (The first run he need not get his breath for.)
  if ((e.cooldown > 0 && e.ranAt !== undefined) || d > RUNNER.from || e.fx * dx + e.fy * dy < 0.8) return false;
  for (const o of others) {
    if (o === e || isDead(o)) continue;
    if (spearDown(o) && o.attack!.aimed === t.id) return false;
    const px = o.x - e.x, py = o.y - e.y, along = px * dx + py * dy;
    if (along > 0 && along < RUNNER.friend && Math.abs(px * dy - py * dx) < 0.9) return false;
  }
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

/** Something solid a hand's breadth ahead of him? */
function blocked(e: Enemy, a: EnemyAttack): boolean {
  const x = e.x + a.dx * 0.25, y = e.y + a.dy * 0.25, q = { x, y, z: e.z };
  collide(q, e.radius);
  return Math.hypot(q.x - x, q.y - y) > 0.12;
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
  // Shouldering something too slowly to be thrown back off it: that stops him too. (Checked only when he has hardly moved: an arrow checks his step as well.)
  if (a.done && s > 0.2 && went < paceAt(s) * dt * 0.3 && blocked(e, a)) return crash(e, ev);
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
  // A friend of his in the way, one busy with a hero or held where it stands (the rest are quick enough): both go down.
  const stuck = (q: Enemy) => held(q, now) || heroes.some((p) => p.act !== 'down' && Math.hypot(p.x - q.x, p.y - q.y) <= RUNNER.aside);
  const o = s > 0.25 ? others.find((q) => q !== e && !isDead(q) && q.act !== 'carried' && isFinite(q.weight) && (q.z ?? 0) === (e.z ?? 0) && Math.hypot(q.x - a.cx, q.y - a.cy) < q.radius + 0.25 && stuck(q)) : undefined;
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
