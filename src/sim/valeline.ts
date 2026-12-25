/**
 * THE SHIELD LINE (numbers: shared/vale/foes.ts LINE). Shields abreast with archers behind them, moving and turning as one body. Their
 * boards are any shield-bearer's (sim/board.ts): nothing gets through from the front. The line is worked out afresh each tick from
 * where they stand and face, so there is nothing of it to send but `line` on each: how many stood when it last closed up (`n`), 0 once
 * it is broken for good, when they fight as any shield and any archer do. Fire under one breaks it; so may a shield falling.
 */
import { ARCHER, FROST, SCRAPPER } from '../shared/tuning';
import { LINE } from '../shared/vale/foes';
import type { Rng } from '../shared/rng';
import { begin, walk } from './enemies';
import { frozen, isDead, snared } from './damage';
import { wayTo } from './pathing';
import type { Enemy, FightEvent, Hero } from './types';

/** A place in the line this tick. `g`: shared by the whole line, `busy` while one of them strikes. */
interface Place { x: number; y: number; fx: number; fy: number; g: { busy: boolean } }
const PLACES = new Map<number, Place>();

const ranked = (e: Enemy) => e.role === 'rank' || e.role === 'rankbow';
/** Of a line that has not broken (it takes no part in pack rushes, and its archers shoot past its shields). */
export const inLine = (e: Enemy) => ranked(e) && e.line?.n !== 0;
const off = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** Broken: each for himself, the shields at a run. */
function scatter(es: Enemy[], now: number, ev: FightEvent[]): void {
  for (const e of es) (e.line = { n: 0 }), e.role === 'rank' && ((e.sprintAt = now), (e.cooldown = Math.min(e.cooldown, 0.3)));
  if (es[0]) ev.push({ k: 'spotted', x: es[0].x, y: es[0].y });
}

/** Once a tick, before the goblins move: each line that has seen someone closes up or breaks, turns, steps, and gives everyone his place. */
export function stepLines(enemies: Enemy[], heroes: Hero[], rng: Rng, now: number, dt: number, ev: FightEvent[]): void {
  PLACES.clear();
  const packs = new Map<number, Enemy[]>();
  for (const e of enemies) if (ranked(e) && e.line?.n !== 0) (packs.get(e.pack ?? -1) ?? packs.set(e.pack ?? -1, []).get(e.pack ?? -1)!).push(e);
  const hs = packs.size ? heroes.filter((h) => h.act !== 'down' && !h.out && h.id !== 'squire' && !h.unseen) : [];
  for (const all of packs.values()) {
    const es = all.filter((e) => !isDead(e)), ranks = es.filter((e) => e.role === 'rank');
    if (!es.length || es.every((e) => e.alert === false) || es.some((e) => e.held)) continue;
    const stood = all.find((e) => e.line)?.line!.n ?? all.filter((e) => e.role === 'rank').length;
    if (ranks.length < 2 || ranks.some((e) => e.burnUntil > now) || (ranks.length < stood && rng.next() < LINE.charge)) { scatter(es, now, ev); continue; }
    if (ranks.length !== stood || es.some((e) => !e.line)) for (const e of es) e.line = { n: ranks.length };
    form(ranks.filter((e) => (e.act === 'chase' || e.act === 'attack') && !frozen(e, now) && !snared(e, now) && (e.tauntUntil ?? -9) <= now), es.filter((e) => e.role === 'rankbow'), hs, now, dt);
  }
}

function form(ranks: Enemy[], bows: Enemy[], hs: Hero[], now: number, dt: number): void {
  if (!ranks.length || !hs.length) return;
  const mid = (es: Enemy[]) => ({ x: es.reduce((n, e) => n + e.x, 0) / es.length, y: es.reduce((n, e) => n + e.y, 0) / es.length });
  // (One left well behind does not drag the others back to him: he comes up to them.)
  const c0 = mid(ranks), near = ranks.filter((e) => off(e, c0) < 2.2), c = mid(near.length ? near : ranks), t = hs.reduce((a, b) => (off(b, c) < off(a, c) ? b : a)), d = off(t, c);
  const sx = ranks.reduce((n, e) => n + e.fx, 0), sy = ranks.reduce((n, e) => n + e.fy, 0), have = Math.atan2(sy, sx), diff = Math.atan2(t.y - c.y, t.x - c.x) - have;
  const turn = Math.max(-LINE.turn * dt, Math.min(LINE.turn * dt, Math.atan2(Math.sin(diff), Math.cos(diff)))), fx = Math.cos(have + turn), fy = Math.sin(have + turn);
  const g = { busy: ranks.some((e) => e.act === 'attack') }, k = (ranks.length - 1) / 2, across = (e: Enemy) => e.x * -fy + e.y * fx, order = [...ranks].sort((a, b) => across(a) - across(b) || a.id - b.id);
  // They walk while they face him and are closed up; they stand while one strikes.
  const facing = ((t.x - c.x) * fx + (t.y - c.y) * fy) / (d || 1), apart = order.some((e, i) => off(e, { x: c.x - fy * (i - k) * LINE.gap, y: c.y + fx * (i - k) * LINE.gap }) > 0.6);
  let step = d > LINE.stop && facing > 0.3 && !g.busy ? Math.min(LINE.pace * dt, d - LINE.stop) : 0;
  if (apart) step *= 0.25;
  if (ranks.some((e) => e.chillUntil > now)) step *= FROST.slow;
  const to = step ? wayTo({ ...c, radius: ranks[0].radius }, t.x, t.y) : c, l = off(to, c) || 1, nx = c.x + ((to.x - c.x) / l) * step, ny = c.y + ((to.y - c.y) / l) * step;
  order.forEach((e, i) => PLACES.set(e.id, { x: nx - fy * (i - k) * LINE.gap, y: ny + fx * (i - k) * LINE.gap, fx, fy, g }));
  const b = (bows.length - 1) / 2, row = [...bows].sort((p, q) => across(p) - across(q) || p.id - q.id);
  row.forEach((e, i) => PLACES.set(e.id, { x: nx - fx * LINE.back - fy * (i - b) * LINE.wide, y: ny - fy * LINE.back + fx * (i - b) * LINE.wide, fx, fy, g }));
}

/** One of a line's turn (`reach`: how far his bow goes here). False: he does as his sort does (an archer about to shoot, or with someone on top of him). */
export function stepRank(e: Enemy, t: Hero, d: number, reach: number, dt: number, ev: FightEvent[]): boolean {
  const p = PLACES.get(e.id);
  if (!p) return false;
  const tx = (t.x - e.x) / (d || 1), ty = (t.y - e.y) / (d || 1);
  if (e.bow && (d < ARCHER.keep || (e.cooldown <= 0 && d <= reach))) return false;
  if (!e.bow && !p.g.busy && d <= SCRAPPER.reach && e.cooldown <= 0 && p.fx * tx + p.fy * ty > 0.5) return (p.g.busy = true), begin(e, 'stab', SCRAPPER.stab, t, ev), true;
  (e.fx = e.bow ? tx : p.fx), (e.fy = e.bow ? ty : p.fy);
  const l = off(e, p);
  if (l > LINE.loose) walk(e, p.x - e.x, p.y - e.y, Math.min(LINE.pace * LINE.catch, l / dt), dt);
  else if (l > 0.004) walk(e, p.x - e.x, p.y - e.y, l / dt, dt);
  return true;
}
