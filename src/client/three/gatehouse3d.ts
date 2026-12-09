/**
 * Wickhold's north gatehouse in 2.5D (client/gatepaint.ts): the drawn facade stood a hair in front of the back wall,
 * its crenels open; behind them the wall-walk's flagstones and the far parapet's inner face, so the towers read as
 * towers (and the curtain as the walk joining them) from the camera's height. The town wall runs off both sides at
 * its own lower height (ground.ts). A drawing, nothing to walk into: the hero stops at the wall, the arch is the way out.
 */
import * as THREE from 'three';
import { Rng } from '../../shared/rng';
import { GATE_HALF, GATE_REACH } from '../../shared/gatehouse';
import { gradeCanvas } from '../darkgold';
import { gateFacade, LOOK_3D } from '../gatepaint';
import { battlement, courses, KIT, type Pen } from '../gatestone';
import { screenQuad } from './redraw3d';

const FRONT = 0.03, BACK = -1.5, WALK = 1.25;

function pen(g: CanvasRenderingContext2D): Pen {
  return { r: (x, y, w, h, col) => ((g.fillStyle = col), g.fillRect(x, y, w, h)), gap: (x, y, w, h) => g.clearRect(x, y, w, h) };
}

/** The stones of a walk (a floor) or of the parapet's far face (merlons `mw` wide cut out of its top, 0 for none), `cols` by `rows`. */
function stones(cols: number, rows: number, mw: number, seed: number): HTMLCanvasElement {
  const c = document.createElement('canvas'), g = c.getContext('2d')!, p = pen(g), rng = new Rng(seed);
  (c.width = cols), (c.height = rows);
  if (mw) {
    const mh = Math.round(LOOK_3D.mh * LOOK_3D.ky);
    courses(p, KIT, rng, 0, mh, cols, rows), battlement(p, KIT, rng, 0, cols, 0, mh, mw);
  } else courses(p, KIT, rng, 0, 0, cols, rows);
  gradeCanvas(c, 'wall');
  return c;
}

/** The gatehouse whose arch is centred on `gx`, standing on the back wall (z 0) at ground level. */
export function gatehouse3d(gx: number): THREE.Group {
  const g = new THREE.Group(), { H, C } = LOOK_3D, x0 = gx - GATE_REACH, x1 = gx + GATE_REACH;
  g.add(screenQuad([[x0, 0, FRONT], [x1, 0, FRONT], [x1, H, FRONT], [x0, H, FRONT]], (cols, rows) => gateFacade(cols, rows, KIT, (c) => gradeCanvas(c, 'wall'))));
  // The wall-walk of each tower and of the curtain: its floor, and the far parapet's face, a merlon wall of its own.
  const parts: [number, number, number][] = [[x0, gx - GATE_HALF, H], [gx - GATE_HALF, gx + GATE_HALF, C], [gx + GATE_HALF, x1, H]];
  parts.forEach(([a, b, top], i) => {
    const yw = top - WALK;
    g.add(screenQuad([[a, yw, FRONT], [b, yw, FRONT], [b, yw, BACK], [a, yw, BACK]], (cols, rows) => stones(cols, rows, 0, 31 + i)));
    g.add(screenQuad([[a, yw, BACK], [b, yw, BACK], [b, top, BACK], [a, top, BACK]], (cols, rows) => stones(cols, rows, 10, 41 + i)));
  });
  return g;
}
