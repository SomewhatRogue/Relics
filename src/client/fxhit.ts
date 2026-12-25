/**
 * A blow landing, thrown along the blow (docs/design/teeth.md 13; Kyle, 2026-12-08: hits looked "squishy"). It was a
 * round puff of sparks and a round puff of blood, the same whichever way the blade went. Now: a few white sparks in a
 * narrow fan ahead of the blade, gone in a blink; blood in drops with height that fly on along the blow and land as
 * stains in a line; and on a heavy blow a tooth knocked loose and a scrap of rag. On a board, sparks and splinters.
 * Which way the blow went: the event doesn't say, so it is the way from the nearest hero to the one hit (close enough
 * for a shot too); kept a moment for the figure's recoil (hitways.ts). A hero hit: away from the nearest goblin's blow
 * is not known, so the old round spray stays. Cosmetic: Math.random is fine here.
 */
import type { FightEvent, Hero } from '../sim/types';
import type { Fx } from './fx';
import { noteHit } from './hitways';

type Hit = Extract<FightEvent, { k: 'hit' }>;
const SPARK = ['#ffffff', '#fff1b0', '#ffd27a'], BLOOD = ['#7a1d1d', '#5a1414', '#9a2a2a'], TOOTH = '#e8e0c8', RAG = '#4a3a2a', SPLINTER = ['#8a6a40', '#6a5030'];

/** The way from the nearest standing hero to (x, y) tiles: a unit vector, or straight down the screen when nobody is near. */
export function blowWay(heroes: readonly Hero[], x: number, y: number): [number, number] {
  let best: Hero | null = null, bd = 14;
  for (const h of heroes) {
    const d = Math.hypot(h.x - x, h.y - y);
    if (h.act !== 'down' && d < bd) (bd = d), (best = h);
  }
  if (!best || bd < 0.05) return best ? [best.fx, best.fy] : [0, 1];
  return [(x - best.x) / bd, (y - best.y) / bd];
}

/** `n` short-lived dots from (x, y) pixels in a fan `spread` radians wide about (dx, dy). */
function fan(fx: Fx, x: number, y: number, dx: number, dy: number, n: number, cols: string[], speed: number, spread: number, glow: boolean, life: number): void {
  const a0 = Math.atan2(dy, dx);
  for (let i = 0; i < n; i++) {
    const a = a0 + (Math.random() - 0.5) * spread, s = speed * (0.55 + Math.random() * 0.7), l = life * (0.6 + Math.random() * 0.6);
    fx.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: l, max: l, col: cols[i % cols.length], glow, grav: 0, stick: false });
  }
}

/** `n` drops from (x, y) pixels at height `z`, thrown along (dx, dy) in a fan; they fall and land as stains (gore.ts). */
export function spray(fx: Fx, x: number, y: number, z: number, dx: number, dy: number, n: number, cols: string[], speed: number, lift: number, spread = 0.7, size = 1): void {
  const a0 = Math.atan2(dy, dx);
  for (let i = 0; i < n; i++) {
    const a = a0 + (Math.random() - 0.5) * spread, s = speed * (0.35 + Math.random() * 0.85);
    fx.gore.gibs.push({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: lift * (0.3 + Math.random() * 0.9), col: cols[i % cols.length], size, head: false, big: false, bounced: true });
  }
}

/** A hit's sparks and blood (fx.ts calls it in place of its two round bursts), and the blow's way noted for the figure. */
export function hitFx(fx: Fx, ev: Hit, x: number, y: number): void {
  if (ev.on === 'hero') {
    fx.burst(x, y - 8, ev.heavy ? 12 : 7, SPARK, ev.heavy ? 70 : 50, true);
    fx.burst(x, y - 6, ev.heavy ? 10 : 5, BLOOD, 45, false, 160, true);
    return;
  }
  const [dx, dy] = blowWay(fx.heroes, ev.x, ev.y), big = ev.heavy;
  noteHit(ev.x, ev.y, dx, dy, big, false, ev.src);
  fan(fx, x + dx * 3, y - 9 + dy * 3, dx, dy, big ? 9 : 5, SPARK, big ? 190 : 140, big ? 0.7 : 0.5, true, 0.16);
  if (ev.boarded) return fan(fx, x, y - 9, -dx, -dy, 6, SPARK, 120, 1.6, true, 0.2), spray(fx, x, y, 8, -dx, -dy, 4, SPLINTER, 40, 60, 1.4);
  spray(fx, x + dx * 2, y + dy * 2, ev.big ? 14 : 8, dx, dy, big ? 10 : 5, BLOOD, big ? 95 : 60, big ? 75 : 45, big ? 0.8 : 0.55);
  if (!big) return;
  // Knocked loose: a tooth that flies furthest and bounces once, a scrap of rag after it.
  fx.gore.gibs.push({ x, y, z: ev.big ? 18 : 10, vx: dx * 125 + (Math.random() - 0.5) * 30, vy: dy * 125 + (Math.random() - 0.5) * 20, vz: 95, col: TOOTH, size: 1, head: false, big: false, bounced: false });
  spray(fx, x, y, 8, dx, dy, 2, [RAG], 70, 80, 0.9, 2);
}
