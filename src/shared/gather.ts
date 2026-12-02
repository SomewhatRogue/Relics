/**
 * When a party is together at a way out or a way in (Kyle, 2026-12-01: "it's a pain in a group to move into the next
 * screen, everyone has to be touching the wall; it should be in a range around any exit or entrance"): someone has
 * walked into it, and everyone else is within `GATHER` tiles of it. Used by the way on (client/game.ts `together`) and the
 * note that counts who's there (checknotes.ts). Pure.
 */
import { inArea, type Area } from './arena.js';

/** How near the way (tiles) the rest of the party has to be. */
export const GATHER = 3.5;

/** Within `r` tiles of the area (0 inside it). */
export const nearArea = (a: Area, x: number, y: number, r = GATHER) =>
  Math.hypot(Math.max(a.x - x, 0, x - (a.x + a.w)), Math.max(a.y - y, 0, y - (a.y + a.h))) <= r;

/** Someone in the way, everyone near it. */
export const gathered = (a: Area, ps: { x: number; y: number }[]) =>
  ps.length > 0 && ps.some((p) => inArea(a, p.x, p.y)) && ps.every((p) => nearArea(a, p.x, p.y));
