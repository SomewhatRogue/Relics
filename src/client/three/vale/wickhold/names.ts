/** A building's name over its own door in the town remade, once you are near enough to be going there. (Its sign, hung in the street, says what it is from further off.) */
import { doorAt, type GameMap } from '../../../../shared/arena';
import { groundLv } from '../../../../shared/heights';
import { nameAt, roofNamed } from '../../../hallnames';
import type { Proj } from '../../overlay3d';
import { unseen } from './behind';

const NEAR = 11, UP = 3.7;
export function doorNames(g: CanvasRenderingContext2D, map: GameMap, me: { x: number; y: number } | null, P: Proj): void {
  if (me) for (const b of map.blocks) {
    if (!b.door || !roofNamed(b)) continue;
    const d = doorAt(b);
    if (Math.hypot(d.x - me.x, d.y - me.y) > NEAR || d.y > me.y + 2) continue;
    const up = groundLv(map, d.x, d.y) * 0.75 + UP;
    if (map.vale!.town && unseen(d.x, up, b.y + b.h + 0.2)) continue;
    const [x, y] = P(d.x, up, b.y + b.h);
    if (x > 0 && y > 0 && x < g.canvas.width && y < g.canvas.height) nameAt(g, b.label!, x, y);
  }
}
