/**
 * The claws (shared/kits.ts `rapier`; numbers shared/claws.ts; docs/design/leap-counter-claws.md).
 * BLEED: a cut that lands adds a stack to what it cuts, every cut starting the time again; the ticks are sim/venom.ts's,
 * the stack's share of a tick set on the goblin (`bleedPer`). A shield-bearer's board stops the cut before it gets here.
 * POUNCE: the hold, let go fully drawn, springs the Rogue (the act 'roll', untouchable, `Hero.pounce`) onto the goblin
 * meant and lands her behind it, facing its back, in a cut that counts as from behind. On the white flash a small
 * goblin is knocked down and a big one staggers. With none to pounce at, a spring ahead.
 * RUPTURE: that landing cut on a goblin with full stacks bursts them in one hit; HAMSTRING: stacks slow its feet.
 */
import { collide } from '../shared/arena';
import { CLAWS } from '../shared/claws';
import { travel } from '../shared/sweep';
import { HERO, SKEWER } from '../shared/tuning';
import type { Swing } from '../shared/weapons';
import { damage, isDead, small } from './damage';
import { faced } from './facing';
import { lurking } from './lurk';
import { stun } from './stuns';
import { bleeding, dazeable } from './venom';
import type { World } from './elements';
import type { Enemy, FightEvent, Hero, Intent } from './types';

/** A claw's cut landed: one more stack of bleed on it (a nest has no blood). */
export function clawStruck(h: Hero, e: Enemy, s: Swing, w: World): void {
  if (!s.claws || isDead(e) || e.kind === 'nest') return;
  if (!bleeding(e, w.now)) (e.bleedNext = w.now + SKEWER.every), (e.bleedStacks = 0);
  e.bleedStacks = Math.min(CLAWS.bleed.most, (e.bleedStacks ?? 0) + 1);
  e.bleedUntil = w.now + CLAWS.bleed.time;
  e.bleedPer = CLAWS.bleed.perTick;
  w.ev.push({ k: 'cutbleed', x: e.x, y: e.y });
}

/** The bleed `e` still had to take from now: its stacks' share for every tick left (as sim/venom.ts ticks it). */
function bleedLeft(e: Enemy, now: number): number {
  const per = Math.max(1, Math.round((e.bleedPer ?? 0) * (e.bleedStacks ?? 0)));
  let n = 0;
  for (let t = Math.max(e.bleedNext ?? now, now); t < (e.bleedUntil ?? 0); t += SKEWER.every) n += per;
  return n;
}

/** The pounce's landing cut on a goblin with full stacks: they burst in one hit, it staggers, the stacks are gone. */
export function rupture(h: Hero, e: Enemy, w: World): boolean {
  if (!rearByPounce(h, e) || isDead(e) || !bleeding(e, w.now) || !e.bleedPer || (e.bleedStacks ?? 0) < CLAWS.bleed.most) return false;
  const n = bleedLeft(e, w.now) + CLAWS.rupture.bonus;
  Object.assign(e, { bleedStacks: undefined, bleedPer: undefined, bleedUntil: w.now });
  w.ev.push({ k: 'rupture', x: e.x, y: e.y });
  if (!damage(e, n, w.now, w.ev, { src: 'rupture', dx: h.fx, dy: h.fy }) && dazeable(e)) stun(e, h.id, w.now, CLAWS.rupture.stagger, w.ev, 'flinch');
  return true;
}

/** HAMSTRING: a goblin bleeding from the claws turns and walks slower a stack (never a boss). Its pace's share. */
export const hamstrung = (e: Enemy, now: number) =>
  e.boss || !e.bleedPer || !bleeding(e, now) ? 1 : 1 - Math.min(CLAWS.hamstring.most, CLAWS.hamstring.per * (e.bleedStacks ?? 0));

/** The pounce's landing cut loosed on the white flash: a small goblin knocked down, a big one staggered. */
export function pounceStruck(h: Hero, e: Enemy, w: World): void {
  if (isDead(e) || !dazeable(e)) return;
  if (small(e)) {
    if (stun(e, h.id, w.now, CLAWS.pounce.down, w.ev, 'stunned', true)) w.ev.push({ k: 'stunned', x: e.x, y: e.y });
  } else stun(e, h.id, w.now, CLAWS.pounce.stagger, w.ev, 'flinch');
}

/** Untouchable now: in the air. */
export const pouncing = (h: Hero) => h.act === 'roll' && !!h.pounce;

/** The landing cut counts as from behind (combat.ts). */
export const rearByPounce = (h: Hero, e: Enemy) => h.pounceFor === e.id && h.act === 'attack' && h.heavy;

/** Somewhere a hero's body can stand: no wall, and the same level. */
function standable(h: Hero, x: number, y: number): boolean {
  const p = { x, y, z: h.z ?? 0, kvx: 0, kvy: 0 } as { x: number; y: number; z?: number; kvx: number; kvy: number; dropped?: number };
  collide(p, HERO.radius);
  return Math.hypot(p.x - x, p.y - y) < 0.02 && (p.z ?? 0) === (h.z ?? 0) && p.dropped === undefined;
}

/** The goblin meant: nearest the pointer on a laptop (within `pick` of it), the one faced on a phone. */
function meant(h: Hero, enemies: Enemy[], aim: Intent): Enemy | null {
  const P = CLAWS.pounce;
  const near = enemies.filter((e) => !isDead(e) && e.kind !== 'nest' && e.act !== 'carried' && (e.z ?? 0) === (h.z ?? 0) && !lurking(e) && Math.hypot(e.x - h.x, e.y - h.y) <= P.range + e.radius);
  if (aim.ax || aim.ay) {
    let best: Enemy | null = null, bd = Infinity;
    for (const e of near) {
      const d = Math.hypot(e.x - h.x - aim.ax, e.y - h.y - aim.ay);
      if (d - e.radius <= P.pick && d < bd) (bd = d), (best = e);
    }
    return best;
  }
  return faced(h, near, P.range);
}

/** Where to land on `e`: its far side from `from`, just outside its body; else round it, nearest the far side first. */
function landing(h: Hero, e: Enemy, from: { x: number; y: number }): { x: number; y: number } | null {
  const dx = e.x - from.x, dy = e.y - from.y, l = Math.hypot(dx, dy) || 1, a0 = Math.atan2(dy / l, dx / l), r = e.radius + HERO.radius + CLAWS.pounce.gap;
  for (const turn of [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1, Math.PI]) {
    const x = e.x + Math.cos(a0 + turn) * r, y = e.y + Math.sin(a0 + turn) * r;
    if (standable(h, x, y)) return { x, y };
  }
  return null;
}

/** The hold let go fully drawn: off onto the goblin meant, or a spring ahead. */
export function startPounce(h: Hero, inp: Intent, enemies: Enemy[], now: number, ev: FightEvent[]): void {
  const e = meant(h, enemies, inp), from = { x: h.x, y: h.y }, flash = h.perfect;
  let to = e ? landing(h, e, from) : null, id = e && to ? e.id : 0;
  if (!to) {
    // Nothing to pounce at (or no room behind it): ahead, to the pointer's way on a laptop, else where you face.
    const l = Math.hypot(inp.ax, inp.ay), dx = l > 0.05 ? inp.ax / l : e ? (e.x - h.x) / (Math.hypot(e.x - h.x, e.y - h.y) || 1) : h.fx, dy = l > 0.05 ? inp.ay / l : e ? (e.y - h.y) / (Math.hypot(e.x - h.x, e.y - h.y) || 1) : h.fy;
    for (let d = CLAWS.pounce.blank; d >= 0.5 && !to; d -= 0.5) if (standable(h, h.x + dx * d, h.y + dy * d)) to = { x: h.x + dx * d, y: h.y + dy * d };
    (h.fx = dx), (h.fy = dy), (id = 0);
  }
  if (!to) return void Object.assign(h, { act: 'idle', actT: 0, perfect: false });
  const d = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  if (id) Object.assign(h, { fx: (to.x - from.x) / d, fy: (to.y - from.y) / d });
  Object.assign(h, { act: 'roll', actT: 0, kvx: 0, kvy: 0, pounce: { x0: from.x, y0: from.y, x1: to.x, y1: to.y, id, flash }, lastRollAt: now });
  ev.push({ k: 'pounce', x: from.x, y: from.y, x2: to.x, y2: to.y, n: id ? 1 : 0 });
}

/** One tick in the air; at the end, down behind the goblin and into the cut. */
export function stepPounce(h: Hero, enemies: Enemy[], dt: number, now: number, ev: FightEvent[]): void {
  const p = h.pounce!, e = p.id ? enemies.find((o) => o.id === p.id) : undefined;
  // The goblin moves on while you are in the air: come down where it is now (if that spot will do).
  if (e && !isDead(e)) {
    const to = landing(h, e, { x: p.x0, y: p.y0 });
    if (to) (p.x1 = to.x), (p.y1 = to.y);
  }
  const left = Math.max(dt, CLAWS.pounce.air - h.actT + dt), k = Math.min(1, dt / left);
  travel(h, (p.x1 - h.x) * k, (p.y1 - h.y) * k, HERO.radius);
  if (h.actT < CLAWS.pounce.air) return;
  if (standable(h, p.x1, p.y1)) (h.x = p.x1), (h.y = p.y1);
  h.pounce = undefined;
  h.landedAt = now;
  if (!e || isDead(e)) return void Object.assign(h, { act: 'idle', actT: 0, perfect: false });
  const dx = e.x - h.x, dy = e.y - h.y, l = Math.hypot(dx, dy) || 1;
  Object.assign(h, { fx: dx / l, fy: dy / l, act: 'attack', actT: 0, heavy: true, combo: 0, hitIds: [], hitAllies: [], snagged: false, counter: false, pounceFor: e.id });
  ev.push({ k: 'land', x: h.x, y: h.y, dx: h.fx, dy: h.fy });
  ev.push({ k: 'swing', x: h.x, y: h.y, src: h.weapon, heavy: true });
}
