/**
 * The Mage Tower's roof the tile way (docs/design/tile-redraw.md, "Making a new asset"): a four-sided slate spire, each
 * slope a drawn face (redraw3d.ts screenQuad, tilekit.ts roofCanvas) lit from the upper left (the west slope brightest,
 * the east darkest), a clean dark line down every hip and along the eaves, a vane on the point. It replaced the old
 * stack of boxes, whose wide middle stood up in front of the North Gate's east tower (Kyle, 2026-12-08): a spire's back
 * hips fall away fast, so at the gate's side of the roof the slates stay below the gate's foot on screen.
 */
import * as THREE from 'three';
import { Rng } from '../../shared/rng';
import { KX, KY, KZ, roofCanvas } from '../tilekit';
import { PITCH_DEG } from '../tilelook';
import type { Boxes } from './boxes';
import { screenQuad } from './redraw3d';

type V3 = [number, number, number];

/** How high the point stands over the eaves, and how far the slates reach past the walls (tiles). */
export const SPIRE = { rise: 4.5, ov: 0.3 };

const PITCH = (PITCH_DEG * Math.PI) / 180, TO_CAM = new THREE.Vector3(0, Math.sin(PITCH), Math.cos(PITCH));
/** Slate a slope (graded purple-grey): lit, its own, and in shadow. */
const SLATE = { lit: 0x5c4e7a, mid: 0x45385e, dark: 0x2e2640 };
const LINE = '#120e18';

/** The spire's square foot, round the walls' middle: [cx, cz, half its side]. */
export function spireFoot(x0: number, x1: number, z0: number, z1: number): [number, number, number] {
  return [(x0 + x1) / 2, (z0 + z1) / 2, Math.min(x1 - x0, z1 - z0) / 2 + SPIRE.ov];
}

/** The flue's top (x, y, z) through the east slope, the eaves at `h`. */
export function spireFlue(x0: number, x1: number, z0: number, z1: number, h: number): V3 {
  const [cx, cz, half] = spireFoot(x0, x1, z0, z1), d = half * 0.5;
  return [cx + d, h + SPIRE.rise * (1 - d / half) + 0.45, cz];
}

/** The vane on the point (boxes onto the roof's own, so they lift off with it). Returns the point's height. */
export function spireVane(R: Boxes, x0: number, x1: number, z0: number, z1: number, h: number): number {
  const [cx, cz] = spireFoot(x0, x1, z0, z1), top = h + SPIRE.rise;
  R.b(cx, top - 0.1, cz, 0.08, 0.5, 0.08, 0x2a2630);
  R.b(cx, top + 0.3, cz, 0.42, 0.05, 0.05, 0x8a8494);
  R.b(cx + 0.18, top + 0.24, cz, 0.12, 0.05, 0.05, 0xd4a537);
  return top;
}

/** A line of pixels from a to b on the picture, pulled half a pixel toward `in` so it stays inside the slope. */
function line(g: CanvasRenderingContext2D, a: number[], b: number[], inn: number[]): void {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2) + 1;
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, d = Math.hypot(inn[0] - x, inn[1] - y) || 1;
    g.fillRect(Math.floor(x + ((inn[0] - x) / d) * 0.6), Math.floor(y + ((inn[1] - y) / d) * 0.6), 1, 1);
  }
}

/**
 * The four slopes onto `roof`, built facing south (`world` takes a point to the room's, as drawHouse's does): each a
 * triangle from two eave corners to the point, drawn only if it faces the camera.
 */
export function drawSpire(roof: THREE.Object3D, x0: number, x1: number, z0: number, z1: number, h: number, seed: number, world: (p: V3) => V3): void {
  const [cx, cz, half] = spireFoot(x0, x1, z0, z1), rng = new Rng(seed), top: V3 = [cx, h + SPIRE.rise, cz];
  const c = (sx: number, sz: number): V3 => [cx + sx * half, h, cz + sz * half];
  // South, west, north, east: each slope's eave corners, left to right as seen from outside.
  const slopes: [V3, V3][] = [[c(-1, 1), c(1, 1)], [c(-1, -1), c(-1, 1)], [c(1, -1), c(-1, -1)], [c(1, 1), c(1, -1)]];
  const scr = (p: V3) => {
    const [x, y, z] = world(p);
    return [x * KX, z * KZ - y * KY];
  };
  for (const [a, b] of slopes) {
    const [wa, wb, wt] = [a, b, top].map((p) => new THREE.Vector3(...world(p)));
    const n = new THREE.Vector3().subVectors(wb, wa).cross(new THREE.Vector3().subVectors(wt, wa)).normalize();
    if (n.dot(TO_CAM) < 0.05) continue;
    // Lit from the upper left: a slope facing west the brightest, east the darkest.
    const base = n.x < -0.3 ? SLATE.lit : n.x > 0.3 ? SLATE.dark : SLATE.mid;
    const pts = [a, b, top].map(scr), c0 = Math.min(...pts.map((p) => p[0])), r0 = Math.min(...pts.map((p) => p[1]));
    const [pa, pb, pt] = pts.map(([x, y]) => [x - c0, y - r0]), mid = [(pa[0] + pb[0] + pt[0]) / 3, (pa[1] + pb[1] + pt[1]) / 3];
    roof.add(
      screenQuad([a, b, top, top], (cols, rows) => {
        const cv = roofCanvas(cols, rows, false, rng, false, base), g = cv.getContext('2d')!;
        g.fillStyle = LINE;
        line(g, pa, pt, mid), line(g, pb, pt, mid), line(g, pa, pb, mid);
        return cv;
      }, world),
    );
  }
}
