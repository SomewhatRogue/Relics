/**
 * What the bot sees in the Haulier's working (docs/selfplay.md; docs/plans/bosses.md, the Haulier's "Teeth"), as a
 * player reads the screen: a track's striped lane (sim/trackshape.ts), the crank's spark circles (sim/sparkshape.ts),
 * the way ahead of a rolling cart, and a burning floor to walk off. Each as the floor it is, for sim/bot/brain.ts.
 * Before these the bot stood on the rails and in the fire, and the fight's numbers were the bot's, not the boss's.
 */
import { HAULIER as H } from '../../shared/tuning';
import { sparkShapes } from '../sparkshape';
import { trackShapes } from '../trackshape';
import { haulState } from '../haulcarts';
import { theBook } from '../bosskit';
import { OWN_KIT } from '../enemies';
import type { Enemy, EnemyAttack } from '../types';

/** How far ahead of a rolling cart its way counts as a floor, in seconds of its roll. */
const AHEAD = 0.45;

const round = (x: number, y: number, r: number, left: number): EnemyAttack => ({
  kind: 'slam', t: 0, windup: left, active: 0.05, recover: 0, dmg: 1, knock: 0, unblockable: true,
  dx: 0, dy: 1, ox: x, oy: y, range: r, arc: 360, cx: x, cy: y, radius: r, done: false,
});

/** The Haulier's floors beyond its own blow: the track lane, the sparks, rolling carts' ways, and the fire. */
export function haulFloors(e: Enemy, now: number): EnemyAttack[] {
  if (e.boss?.who !== 'haulier') return [];
  const out = [...trackShapes(e, now), ...sparkShapes(e).filter((a) => a.t >= (a.tell ?? 0))];
  const bk = theBook();
  for (const p of bk ? haulState(bk).props : []) {
    if (p.kind !== 'cart' || !p.roll) continue;
    const sp = Math.abs(p.roll), dx = p.wx ?? Math.sign(p.roll), dy = p.wy ?? 0;
    out.push({ kind: 'charge', t: 0, windup: AHEAD, active: 0.05, recover: 0, dmg: H.cart.dmg, knock: 0, unblockable: true, dx, dy, ox: p.x, oy: p.y, range: sp * AHEAD, arc: 0, cx: p.x, cy: p.y, radius: p.radius, done: false });
  }
  // A burning floor (the crank's): walked off, never rolled through (long `left`).
  for (const s of OWN_KIT.slicks) if (s.lit >= 0 && now < s.lit + (s.burn ?? 0)) out.push(round(s.x, s.y, s.r, 3));
  return out;
}

/**
 * A way out of a circle whose short way out runs into the boss's own body (the overhead, thrown just ahead of it onto
 * where its hero stood; the circle stays where it was thrown, only the boss turns). Square across the line to the boss,
 * on the side of the circle's middle the hero is already on. (The first pass backed straight off the boss, which from
 * a hero hugging it runs through the circle's middle first: the long way out, and the overhead's hits.)
 */
export function roundAbout(e: Enemy, a: EnemyAttack, hx: number, hy: number, ox: number, oy: number): [number, number] {
  if (a.cx === e.x && a.cy === e.y) return [ox, oy];
  const bx = e.x - hx, by = e.y - hy, bl = Math.hypot(bx, by) || 1;
  if ((ox * bx + oy * by) / bl < 0.3 || bl > e.radius + 2.2) return [ox, oy];
  const ux = bx / bl, uy = by / bl, side = uy * (hx - a.cx) - ux * (hy - a.cy) >= 0 ? 1 : -1;
  return [uy * side, -ux * side];
}
