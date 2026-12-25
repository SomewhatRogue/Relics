/**
 * The valley's trees, bushes and rocks: thousands stand, a few hundred are drawn. A handful of each kind is grown once, in
 * four finenesses, and stamped where the things list says (instances), near ones full, further ones plainer. The camera
 * never turns, so what it can see is a wedge running north from your hero, and only that wedge is ever asked for.
 */
import * as THREE from 'three';
import { BEHIND } from '../../../shared/vale/crowns';
import type { Thing } from '../../../shared/vale/things';
import { rock } from './build';
import { Geo } from './geo';
import { ash, bush, oak, thorn } from './trees';

/** Kinds stamped rather than built one by one. */
export const FLOCK = new Set<Thing['k']>(['oak', 'ash', 'thorn', 'bush', 'rock']);
const LITTLE = new Set<Thing['k']>(['bush', 'rock']);
/** How many different ones of a kind are grown, and how far off (tiles) each fineness is used to. Near ones throw the shadow of the one drawn for far off: same boughs, a quarter of the cost. */
const SORTS = 4, NEAR = 23, MID = 36, LONG = 116, FAR = 190, SMALL = 78, CELL = 32;
/** How much of a tree is grown for each (trees.ts `lod`), and how many of a sort can stand at once. 3 is the shadow alone, never drawn itself. */
const LOD = [1, 0.25, 0.12, 0, 0.03], ROOM = [48, 160, 200, 160, 420];
type Fine = 0 | 1 | 2 | 3 | 4;
const GROW = { oak, ash, thorn, bush, rock: (g: Geo, o: Thing) => rock(g, o) };
const spot = new THREE.Matrix4(), SHADE = 30, UNSEEN = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: THREE.DoubleSide });

interface Stamp { mesh: THREE.InstancedMesh; n: number }
export class Flock {
  readonly group = new THREE.Group();
  private cells = new Map<number, Thing[]>();
  private stamps = new Map<string, Stamp>();
  private at: [number, number] | null = null;
  /** Drawn at the last look, for the tests and the perf readout. */
  shown = 0;

  constructor(things: readonly Thing[], private up: (x: number, z: number) => number, private mat: THREE.Material) {
    for (const o of things) if (FLOCK.has(o.k)) { const k = this.key(o.x, o.y), l = this.cells.get(k); l ? l.push(o) : this.cells.set(k, [o]); }
  }
  private key = (x: number, z: number) => Math.floor(x / CELL) + 64 + (Math.floor(z / CELL) + 64) * 1024;

  /** The stamp for a kind, sort and fineness, grown the first time it is wanted. */
  private stamp(k: Thing['k'], sort: number, fine: Fine): Stamp {
    const id = `${k}${sort}${fine}`;
    let s = this.stamps.get(id);
    if (s) return s;
    const g = new Geo(), o: Thing = { k, x: 0, y: 0, seed: sort + 1 };
    if (fine !== 3) (GROW[k as keyof typeof GROW] as (g: Geo, o: Thing, lod?: number) => void)(g, o, LOD[fine]);
    const mesh = new THREE.InstancedMesh(fine === 3 ? this.stamp(k, sort, LITTLE.has(k) ? 1 : 2).mesh.geometry : g.build(), fine === 3 ? UNSEEN : this.mat, ROOM[fine]);
    (mesh.frustumCulled = false), (mesh.castShadow = fine === 3), (mesh.receiveShadow = fine < 2), (mesh.count = 0);
    this.group.add(mesh);
    this.stamps.set(id, (s = { mesh, n: 0 }));
    return s;
  }
  /** Grow every stamp before anyone walks, one a step, so none is grown in the middle of a walk. */
  *grow(): Generator<void> {
    for (const k of FLOCK) for (let i = 0; i < SORTS; i++) for (const f of [0, 1, 2, 3, 4] as const) if (!LITTLE.has(k) || (f !== 2 && f !== 4)) this.stamp(k, i, f), yield;
  }

  /** How thick the wood is round your hero, 0 to 1: the fine trees run less far in a thick one, where there are a great many and each hides the next. */
  private thick(x: number, z: number): number {
    let n = 0;
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const o of this.cells.get(this.key(x + i * CELL, z + j * CELL)) ?? []) if (!LITTLE.has(o.k) && Math.hypot(o.x - x, o.y - z) < 24) n++;
    return Math.max(0, Math.min(1, (n - 12) / 20));
  }

  /** Stamp what can be seen from your hero. Asked every frame, done only once they have gone a little way. */
  look(x: number, z: number): void {
    if (this.at && Math.hypot(x - this.at[0], z - this.at[1]) < 2.5) return;
    this.at = [x, z], (this.shown = 0);
    for (const s of this.stamps.values()) s.n = 0;
    // (How fast the view opens out as it goes north, by the shape of the screen: a phone upright sees a third as wide as a laptop.)
    const wide = typeof innerWidth === 'undefined' ? 1.6 : innerWidth / innerHeight, open = (wide < 1 ? 0.62 : 0.47) * wide + 0.06, thick = this.thick(x, z), near = NEAR - 13 * thick, long = LONG - 40 * thick, edge = (q: number) => 9 + Math.max(0, z - q + 17) * open;
    for (let cz = z + 24; cz > z - FAR - CELL; cz -= CELL) {
      const half = edge(cz - CELL);
      for (let cx = x - half; cx < x + half + CELL; cx += CELL) for (const o of this.cells.get(this.key(cx, cz)) ?? []) {
        const d = Math.hypot(o.x - x, o.y - z), small = LITTLE.has(o.k);
        if (d > (small ? SMALL : FAR) || o.y > z + 20 || (Math.abs(o.x - x) > edge(o.y) && d > SHADE)) continue;
        const fine: Fine = d < near ? 0 : d < MID || small ? 1 : d < long ? 2 : 4, s = this.stamp(o.k, (o.seed ?? 0) % SORTS, fine), k = o.s ?? 1;
        if (s.n >= s.mesh.instanceMatrix.count) continue;
        spot.makeScale(k, k, k).setPosition(o.x, this.up(o.x, o.y), o.y);
        // (Behind the lens there is only its shadow to see.)
        if (o.y < z + BEHIND + 0.5) s.mesh.setMatrixAt(s.n++, spot), this.shown++;
        if (d < SHADE) { const q = this.stamp(o.k, (o.seed ?? 0) % SORTS, 3); if (q.n < q.mesh.instanceMatrix.count) q.mesh.setMatrixAt(q.n++, spot); }
      }
    }
    for (const s of this.stamps.values()) (s.mesh.count = s.n), (s.mesh.visible = s.n > 0), (s.mesh.instanceMatrix.needsUpdate = true);
  }
  dispose(): void {
    for (const s of this.stamps.values()) s.mesh.geometry.dispose(), s.mesh.dispose();
  }
}
