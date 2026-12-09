/**
 * Wickhold's north gatehouse, as the map knows it (Kyle, 2026-12-08: "need the gate out of town to look like a gate"):
 * where it stands along the back wall and its measures in tiles, and the town's wall torches with the two that
 * light its arch. Drawn by client/gatepaint.ts (both views). Pure.
 */

/** Tiles from the gate's middle to each jamb (a passage three wide, wide enough for a cart), and on to a tower's far edge. */
export const GATE_HALF = 1.5;
export const GATE_REACH = 3.75;

/** The wall torches along the back wall, before the gate's own (x; each burns at y -1.6, up the wall's face). */
export const WALL_TORCHES = [6, 14, 22, 34, 40, 46, 58];

/** The back wall's torches with two flanking the arch at `gx`; any other torch within the towers' reach goes. */
export function gateTorches(gx: number): { x: number; y: number }[] {
  const xs = WALL_TORCHES.filter((x) => Math.abs(x - gx) > GATE_REACH + 0.5);
  return [...xs, gx - GATE_HALF - 0.35, gx + GATE_HALF + 0.35].sort((a, b) => a - b).map((x) => ({ x, y: -1.6 }));
}
