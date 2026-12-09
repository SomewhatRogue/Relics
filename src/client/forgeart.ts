/**
 * Which picture a piece on Halvard's anvil takes (docs/design/forge-on-the-beat.md): one per family
 * (shared/forgeparts.ts), each drawn by code the tile way and taking shape part by part. `shapeOf` reads how
 * far each kind of part has come from the blows landed; `pieceX` says where a blow of a part lands.
 */
import { partDone, type ForgeState } from '../shared/forgebeat';
import type { FamilyId } from '../shared/forgeparts';
import { blowX, drawBlade, type BladeShape, type Shades } from './swordart';
import { drawHead, headBlowX } from './headart';
import { bowBlowX, drawBowIron } from './bowart';
import { drawStaffHead, staffBlowX } from './staffart';
import { drawPlate, plateBlowX } from './armourart';

type Draw = (g: CanvasRenderingContext2D, x: number, y: number, s: BladeShape, sh: Shades) => void;
type At = (x: number, s: BladeShape, kind: string, i: number, n: number) => number;

const ART: Record<FamilyId, { draw: Draw; at: At }> = {
  blade: { draw: drawBlade, at: blowX },
  head: { draw: drawHead, at: headBlowX },
  bow: { draw: drawBowIron, at: bowBlowX },
  staff: { draw: drawStaffHead, at: staffBlowX },
  armour: { draw: drawPlate, at: plateBlowX },
};

/** The piece as it stands, from how each kind of part's blows have landed. */
export function shapeOf(s: ForgeState): BladeShape {
  const k = (kind: string) => partDone(s, s.kinds.indexOf(kind as never)).landed;
  const q = s.blows.find((b) => b.part === s.quench);
  return { draw: k('draw'), shape: k('shape'), edge: k('edge'), point: k('point'), cold: !!q?.mark };
}

export const drawPiece = (f: FamilyId, g: CanvasRenderingContext2D, x: number, y: number, s: BladeShape, sh: Shades) => ART[f].draw(g, x, y, s, sh);
/** Where the `i`th of `n` blows of part `part` lands (field x). */
export const pieceX = (s: ForgeState, x: number, shape: BladeShape, part: number, i: number, n: number) => ART[s.family].at(x, shape, s.kinds[part], i, n);
