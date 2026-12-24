/**
 * The three rings the low view lays under whoever is marked (docs/design/aiming.md, rule 4), modelled as a low kerb of flat
 * facets with a dark foot either side, so its outline holds on grass, road and at dusk. Told apart by shape alone: `in`,
 * closed; `far`, four corners with the ways between them open; `close`, pressed flat with a deep notch toward the foe.
 * A unit across from the middle to the ridge; three/lockmark3d.ts sizes and places it.
 */
import * as THREE from 'three';
import type { Reads } from '../aimreach';
import { Geo, type Ramp } from './vale/geo';

/** You locked on: gold, as a Mage's chosen foe always was. Marked for you: pale bone. */
export const LOCKED: Ramp = [0x5a3812, 0x9a6620, 0xc98f2e, 0xe8b94c, 0xf8dc86], MARKED: Ramp = [0x46433c, 0x716c60, 0x99927f, 0xbdb5a0, 0xdcd4be];
const FOOT: Ramp = [0x14100c, 0x14100c, 0x14100c, 0x1a1510, 0x1a1510];
/** The kerb cut across, from the outside in: how far out from its line, and how high. */
const CUT: readonly [number, number][] = [[0.17, 0], [0.09, 0.05], [0, 0.17], [-0.12, 0.05], [-0.2, 0]];

type P = [number, number];
const round = (a: number, b: number, n: number, r = 1): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [Math.cos(t) * r, Math.sin(t) * r]; });

/** The line each ring runs along, seen from over it (east, south); one that closes ends where it began. */
function lines(k: Reads): P[][] {
  if (k === 'in') return [round(0, 360, 18)];
  if (k === 'far') return [45, 135, 225, 315].map((m) => round(m - 21, m + 21, 3, 1.1));
  // (South is toward you: 90 degrees. The notch is cut in that side, where it shows.)
  const flat = round(122, 418, 14).map(([x, z]): P => [x * 1.12, z * 0.62]);
  return [[...flat, [0, -0.06], flat[0]]];
}

/** Along a line, its kerb. */
function kerb(g: Geo, line: P[], ramp: Ramp): void {
  const shut = Math.hypot(line[0][0] - line[line.length - 1][0], line[0][1] - line[line.length - 1][1]) < 1e-6, n = line.length;
  const out = line.map(([x, z], i): P => {
    const a = line[i ? i - 1 : shut ? n - 2 : 0], b = line[i < n - 1 ? i + 1 : shut ? 1 : n - 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    return [dz / l, -dx / l];
  });
  const at = (i: number, c: number): [number, number, number] => [line[i][0] + out[i][0] * CUT[c][0], CUT[c][1], line[i][1] + out[i][1] * CUT[c][0]];
  for (let i = 0; i < n - 1; i++) for (let c = 0; c < CUT.length - 1; c++) g.quad(at(i, c), at(i, c + 1), at(i + 1, c + 1), at(i + 1, c), c === 0 || c === 3 ? FOOT : ramp);
  // (The ends of a broken one.)
  if (!shut) for (const i of [0, n - 1]) g.tri(at(i, 1), at(i, 2), at(i, 3), ramp);
}

/** Flat paint, its own whatever the light, but never a glow; drawn a little nearer the eye than it lies, by this share of its size, so grass before it does not hide it (and never so near that its far side crosses the one standing in it). */
const NEARER = 0.75;
export function ringPaint(): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => void (sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    gl_Position = projectionMatrix * vec4(mvPosition.xyz * (1.0 - ${NEARER.toFixed(2)} * length(modelMatrix[0].xyz) / max(3.0, length(mvPosition.xyz))), 1.0);`));
  m.customProgramCacheKey = () => 'aim-ring';
  return m;
}

export function ringShape(k: Reads, ramp: Ramp): THREE.BufferGeometry {
  const g = new Geo();
  for (const l of lines(k)) kerb(g, l, ramp);
  return g.build();
}
