/**
 * The tile look (docs/design/graphics-overhaul.md, "The tile look", Kyle 2026-11-19: SNES-era tile art, dark and gritty)
 * and the tile redraw (docs/design/tile-redraw.md).
 * They were options to compare. **They are the game now** (Kyle, 2026-11-23: "just leave on tiles and redraw"): the
 * TILES and REDRAW buttons and their saved settings are gone, so no device is left on the old look by a choice made
 * once to compare. `?tiles=0` and `?redraw=0` in the address still turn them off, for the look scripts that compare.
 * TILES: stone and timber snapped to a few shades each with more spread between them (darkgold.ts), the stone floor
 * laid tile by tile with no flecks (tilefloor.ts), dark outlines on figures and on what stands in front of something
 * further off (three/post.ts, three/figmat.ts).
 * REDRAW: the 2.5D view at 20 render pixels a tile looking down at 36.87 degrees, so a floor tile is exactly 20 by 12
 * pixels and a wall 16 a tile of height; the floor, the house fronts and roofs, the trees and the ground's layout drawn
 * at that size (three/redrawfloor.ts, three/redraw3d.ts, docs/design/forest-redraw.md).
 * (TILT, the camera at 30 degrees, came out 2026-11-20: Kyle kept today's angle, which the redraw's grid also wants.)
 * Read once at load (the grade is painted into cached canvases, the pitch into every card).
 */

/** Today's pitch (degrees); the redraw's, whose sine and cosine are 0.6 and 0.8. */
export const PITCH_TODAY = 36;
export const PITCH_REDRAW = (Math.atan2(3, 4) * 180) / Math.PI;
/** Render pixels a tile across under REDRAW. */
export const REDRAW_PPU = 20;

const read = (name: 'tiles' | 'redraw'): string | null => (typeof location === 'undefined' ? null : new URLSearchParams(location.search).get(name));
// (The settings the buttons used to save: cleared, so nothing stale is left on a device.)
try {
  if (typeof localStorage !== 'undefined') localStorage.removeItem('relic.tiles'), localStorage.removeItem('relic.redraw');
} catch {
  /* no storage */
}

const on = (v: string | null) => v !== null && v !== '0' && v !== 'off';
const tilesRaw = read('tiles'), redrawRaw = read('redraw');

/**
 * TILES, the game since 2026-11-23 (`?tiles=0` in the address for the look before it). `even`: a tile exactly
 * 16 render pixels in 2.5D (`?even=1`, off): Kyle found it too close and the walk too slow, since figures keep their own
 * size and so stood about a fifth bigger against the floor. The redraw keeps today's scale instead (20 a tile).
 */
export const TILES = { on: tilesRaw === null || on(tilesRaw), even: typeof location !== 'undefined' && on(new URLSearchParams(location.search).get('even')) };
// (On by default in a page only: Node's tests build today's 3D, which `?redraw=0` still shows.)
export const REDRAW = { on: redrawRaw === null ? typeof location !== 'undefined' : on(redrawRaw) };
/**
 * The camera's angle. It was a player's choice (Kyle, 2026-11-23: "give me the ability to toggle it in game"): HIGH, the
 * redraw's own; LOW, about 24 degrees; LOWEST, about 17. Each is an angle where a floor tile is a whole number of render
 * pixels deep (12, 8, 6 of its 20 across), so the ground is drawn at that size (tilekit.ts KZ) and stays crisp; a wall's
 * height rounds to the nearest pixel (16, 18, 19). Locked to LOW (Kyle, 2026-12-03: "lock screen into the low angle and
 * get rid of the option"): the ANGLE button and its saved setting are gone. `?pitch=high` or `?pitch=30` in the address
 * still wins, for comparing. Node's tests keep HIGH, the angle their numbers were taken at.
 */
export type Angle = 'high' | 'low' | 'lowest';
const ANGLES: Record<Angle, number> = { high: PITCH_REDRAW, low: (Math.asin(0.4) * 180) / Math.PI, lowest: (Math.asin(0.3) * 180) / Math.PI };
const isAngle = (v: string | null): v is Angle => v === 'high' || v === 'low' || v === 'lowest';
function startAngle(): { name: Angle | null; deg: number } {
  if (typeof location === 'undefined') return { name: 'high', deg: PITCH_REDRAW };
  const u = new URLSearchParams(location.search).get('pitch'), n = parseFloat(u ?? '');
  if (isAngle(u)) return { name: u, deg: ANGLES[u] };
  if (n >= 15 && n <= 60) return { name: null, deg: n };
  return { name: 'low', deg: ANGLES.low };
}
// (The setting the ANGLE button used to save: cleared, so nothing stale is left on a device.)
try {
  if (typeof localStorage !== 'undefined') localStorage.removeItem('relic.angle');
} catch {
  /* no storage */
}
const angle = startAngle();
/** Which angle the camera is at (null: one given by number in the address). */
export const ANGLE = angle.name;
/** The 2.5D camera's pitch in degrees. */
export const PITCH_DEG = REDRAW.on ? angle.deg : PITCH_TODAY;
