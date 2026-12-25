/**
 * Wickhold remade, for the 2.5D view: its ground (floor.ts), and everything that stands on it, made once and gathered a
 * neighbourhood to a drawing, so the whole town is a few dozen draws and only what is ahead is asked for. The room walks into
 * the same list (shared/vale/wickhold/). Made a step at a time (../warm.ts).
 */
import * as THREE from 'three';
import type { GameMap } from '../../../../shared/arena';
import { Rng } from '../../../../shared/rng';
import { reliefAt } from '../../../../shared/vale/relief';
import { SIZE } from '../../../../shared/vale/scale';
import type { Thing } from '../../../../shared/vale/things';
import type { Ground } from '../../ground';
import * as B from '../build';
import { Geo } from '../geo';
import { GRASS, HAY } from '../ramps';
import { ash, bush, oak } from '../trees';
import { BLOW, paint } from '../valeground';
import { paveSteps, within } from './floor';
import { AT_HEIGHT, TOWN_MAKERS, type Make } from './index';
import { glowsOf } from './lights';

const VALLEYS: Record<string, Make> = { ash: (g, o) => ash(g, o, 0.6), bush: (g, o) => bush(g, o, 0.7), cart: B.cart, well: B.well };
/** A neighbourhood's side, in tiles. */
const CELL = 19;

/** The woods over the wall, thin, seen through the breach and the arch. */
function outside(g: Geo, up: (x: number, z: number) => number): void {
  const r = new Rng(71);
  for (let i = 0; i < 26; i++) {
    const x = r.range(-8, 84), z = r.range(-40, -9);
    if (Math.abs(x - 56) < 5) continue;
    const t = new Geo(), s = r.range(0.7, 1);
    const k = r.next() < 0.5 ? 'oak' : 'ash';
    (k === 'oak' ? oak : ash)(t, { k, x: 0, y: 0, seed: 1 + (i % 4) }, 0.12), g.take(t, x, up(x, z), z, s);
  }
}
/** Grass by the blade wherever grass is laid, inside the walls. */
function blades(g: Geo, m: GameMap, up: (x: number, z: number) => number): void {
  const r = new Rng(83), pave = m.vale!.town!.pave, lawns = pave.filter((p) => p.mat === 'grass' && p.x > -5), off = pave.filter((p) => p.mat !== 'grass'), water = m.water ?? [];
  for (const p of lawns) for (let i = 0, n = p.w * p.h * 2.4; i < n; i++) {
    const x = r.range(p.x, p.x + p.w), z = r.range(p.y, p.y + p.h);
    if (within(p, x, z) < 0.15 || off.some((q) => pave.indexOf(q) > pave.indexOf(p) && within(q, x, z) > -0.1) || m.blocks.some((b) => x > b.x - 0.1 && x < b.x + b.w + 0.1 && z > b.y - 0.1 && z < b.y + b.h + 0.1) || water.some((w) => x > w.x - 0.2 && x < w.x + w.w + 0.2 && z > w.y - 0.2 && z < w.y + w.h + 0.2)) continue;
    const lush = Math.sin(x * 0.6 + Math.sin(z * 0.4) * 2) * 0.5 + Math.sin(z * 0.7 + x * 0.3) * 0.5, k = lush > 0.3 ? 5 : 3, y = up(x, z), dry = Math.sin(x * 0.3 + 4) * Math.cos(z * 0.23) > 0.4;
    for (let j = 0; j < k; j++) { const a = r.range(-1, 1), h = SIZE.grass * (lush > 0.3 ? 1.5 : 0.9) * r.range(0.7, 1.3), w = r.range(0.035, 0.06), bx = x + a * 0.12, bz = z + r.range(-0.1, 0.1); g.tri([bx - w, y, bz], [bx + w, y, bz], [bx + a * h * 0.5, y + h, bz + r.range(-0.05, 0.12)], dry ? HAY : GRASS, dry ? -0.2 : 0, 0.36 + r.range(0, 0.36), 1); }
  }
  // Weeds at the foot of every wall, where nobody treads.
  for (const b of m.blocks) if (b.w * b.h > 5 && b.x > 2 && b.y > 2) for (let i = 0, n = Math.round((b.w + b.h * 2) * 0.8); i < n; i++) {
    const q = r.range(0, b.w + b.h * 2), o = r.range(0.06, 0.34), [x, z] = q < b.w ? [b.x + q, b.y + b.h + o] : q < b.w + b.h ? [b.x - o, b.y + q - b.w] : [b.x + b.w + o, b.y + q - b.w - b.h];
    if ((b.door && q < b.w && Math.abs(q - b.w / 2) < 1.8) || x < 3 || x > m.w - 3 || m.blocks.some((c) => c !== b && x > c.x && x < c.x + c.w && z > c.y && z < c.y + c.h)) continue;
    for (let j = 0, y = up(x, z), dry = r.next() < 0.3; j < 4; j++) { const a = r.range(-1, 1), h = r.range(0.25, 0.75), w = r.range(0.035, 0.06); g.tri([x + a * 0.14 - w, y, z], [x + a * 0.14 + w, y, z], [x + a * h * 0.6, y + h, z + 0.06], dry ? HAY : GRASS, dry ? -0.2 : 0, r.range(0.36, 0.72), 1); }
  }
}

/** Everything that stands on it, a neighbourhood at a time, then the woods outside (`far`), then the grass (`lawn`). */
export function* pieces(m: GameMap, up: (x: number, z: number) => number): Generator<{ g: Geo; what: 'cell' | 'far' | 'lawn' }, void> {
  const cells = new Map<string, Thing[]>();
  for (const o of m.vale!.things) { const x = o.x2 === undefined ? o.x : (o.x + o.x2) / 2, z = o.y2 === undefined ? o.y : (o.y + o.y2) / 2, k = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`, l = cells.get(k); l ? l.push(o) : cells.set(k, [o]); }
  for (const list of cells.values()) {
    const g = new Geo();
    for (const o of list) {
      const from = g.count, make = TOWN_MAKERS[o.k] ?? VALLEYS[o.k];
      if (!make) { MISSING.add(o.k); continue; }
      make(g, o);
      if (!AT_HEIGHT.has(o.k)) g.lift(from, up(o.x, o.y + 0.05));
    }
    yield { g, what: 'cell' };
  }
  const far = new Geo(); outside(far, up);
  yield { g: far, what: 'far' };
  const lawn = new Geo(); blades(lawn, m, () => 0), lawn.drape(0, up);
  yield { g: lawn, what: 'lawn' };
}

export function* townSteps(m: GameMap): Generator<void, Ground> {
  const v = m.vale!, group = new THREE.Group(), hard = paint(false), soft = paint(true), floor = yield* paveSteps(m), up = (x: number, z: number) => reliefAt(v, m.w, m.h, x, z), made: THREE.Mesh[] = [];
  group.add(floor.group);
  for (const { g, what } of pieces(m, up)) {
    if (g.count) {
      const q = new THREE.Mesh(g.build(), what === 'lawn' ? soft : hard);
      (q.castShadow = what === 'cell'), (q.receiveShadow = true), (q.matrixAutoUpdate = false), group.add(q), made.push(q);
    }
    yield;
  }
  const { lights, lamps, fires } = glowsOf(m, up);
  return {
    group, fires, lights, lamps, near: (x, z, now) => void BLOW.uBlow.value.set(x, z, now, 0), trees: () => {}, decals: () => {}, wet: () => {},
    dispose: () => (made.forEach((q) => q.geometry.dispose()), hard.dispose(), soft.dispose(), floor.dispose()),
  };
}
/** Kinds nobody makes yet, for the tests. */
export const MISSING = new Set<string>();
