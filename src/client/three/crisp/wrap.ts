/**
 * A skin drawn round a bone by a rule: `at(u, a)` says where it is, `u` from its top or middle (0) to its edge (1), `a`
 * the way round from the front. For what a loft's level rings cannot do: a hat's waved brim, a sleeve cut on the slant.
 */
import * as THREE from 'three';
import { V, type Part } from './kit';
import type { Ramp } from './paint';

const v = V(), w = V();
export function wrap(p: Part, r: Ramp, rows: number, seg: number, at: (u: number, a: number, out: THREE.Vector3) => void, o: { two?: boolean; flat?: boolean; at?: [number, number, number]; rot?: [number, number, number] } = {}): void {
  const g = new THREE.BufferGeometry(), pos: number[] = [], idx: number[] = [], n = seg + 1;
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) at(j / rows, (i === seg ? 0 : i / seg) * Math.PI * 2, v), pos.push(v.x, v.y, v.z);
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) {
    const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), g.setIndex(idx), g.computeVertexNormals();
  // (The seam closed: the first and last points of a ring share a normal.)
  const q = g.getAttribute('normal');
  for (let j = 0; j <= rows; j++) {
    const a = j * n, b = a + seg;
    v.fromBufferAttribute(q, a).add(w.fromBufferAttribute(q, b)).normalize(), q.setXYZ(a, v.x, v.y, v.z), q.setXYZ(b, v.x, v.y, v.z);
  }
  p.s.add(p, r, g, o);
}
