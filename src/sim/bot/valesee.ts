/**
 * What the self-play bot makes of open ground (shared/vale/foes.ts), as a plain player would: a spear runner's line is stepped off once
 * it is fixed and he has been seen coming (sim/bot/react.ts's delay from there), a horn going up is what is shot first or run at, and a
 * shield line is gone round rather than hit. sim/bot/brain.ts asks; only on a map of the valley.
 */
import { currentMap } from '../../shared/arena';
import { HERO, WEAPONS } from '../../shared/tuning';
import { BLOWER } from '../../shared/vale/foes';
import { reachOf } from '../../shared/vale/reach';
import { calling } from '../hornstate';
import { spearDown } from '../spearrun';
import { inLine } from '../valeline';
import type { Enemy, EnemyAttack, Hero, Intent } from '../types';
import { sees, type Eyes } from './react';

/** Off, a bot that knows none of this and goes at whoever is nearest (scripts/valefoes.ts --plain: is each worth answering?). */
export const OPEN_SENSE = { on: true };

/** A run to step out of now: fixed on its line, and noticed ('no' for any other). `eyes` left out: at once. */
export function runDue(e: Enemy, a: EnemyAttack, h: Hero, eyes: Eyes | undefined, now: number): 'no' | 'yes' | 'wrong' {
  if (!a.run || !a.lock || !spearDown(e) || !OPEN_SENSE.on) return 'no';
  return eyes ? sees(eyes, h, e, a, now, true) : 'yes';
}

/** How far off this one shoots here, if it does: most of what the weapon reaches in the valley. */
export function openReach(h: Hero, plain: number): number {
  const m = currentMap(), w = WEAPONS[h.weapon];
  return m.vale ? Math.min(20, w.heavy.range * reachOf(m, h.weapon).reach * 0.75) : plain;
}

/** Who to go for before whoever is nearest: for a bow, a spear runner on his way; a horn blower within a bow's reach, or, for a blade, one with nobody else close. */
export function openMark(h: Hero, foes: Enemy[], reach: number, now: number): Enemy | null {
  if (!currentMap().vale || !OPEN_SENSE.on) return null;
  const d = (e: Enemy) => Math.hypot(e.x - h.x, e.y - h.y), run = reach > 6 ? foes.find((e) => spearDown(e) && e.attack!.aimed === h.id && d(e) <= reach * 1.3) : undefined;
  if (run) return run;
  const b = foes.find((e) => e.role === 'blower' && !e.call?.blown && !e.horn?.done && e.alert !== false);
  if (!b) return null;
  if (d(b) <= Math.max(reach, calling(b, now) ? reach * 1.3 : 0)) return b;
  return foes.every((e) => e === b || e.alert === false || d(e) > 2.5) && d(b) < BLOWER.far + 8 ? b : null;
}

/** The way round a shield line whose boards are toward `h` (null: nothing to go round): along a ring about it, the way already begun. */
export function roundLine(h: Hero, tgt: Enemy, foes: Enemy[], ranged: boolean, i: Intent, side: number): { way: Intent; side: number } | null {
  if (!currentMap().vale || !OPEN_SENSE.on || !inLine(tgt)) return null;
  const line = foes.filter((e) => e.pack === tgt.pack && e.role === 'rank' && inLine(e));
  if (!line.length) return null;
  const n = line.length, cx = line.reduce((s, e) => s + e.x, 0) / n, cy = line.reduce((s, e) => s + e.y, 0) / n, fx = line[0].fx, fy = line[0].fy, dx = h.x - cx, dy = h.y - cy, r = Math.hypot(dx, dy) || 1;
  // Off their front already: hit what is there. (A board struck from the front is a blow wasted.)
  if ((dx * fx + dy * fy) / r < -0.1 || r > 16) return null;
  const s = side || (dx * -fy + dy * fx >= 0 ? 1 : -1), want = ranged ? 6 : 3.2 + HERO.radius, k = Math.max(-1, Math.min(1, want - r));
  return { side: s, way: { ...i, mx: (-dy / r) * s + (dx / r) * k, my: (dx / r) * s + (dy / r) * k } };
}
