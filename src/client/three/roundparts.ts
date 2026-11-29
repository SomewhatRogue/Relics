/**
 * Route 1's shapes (knight3d.ts, gob3d.ts): rounded, tapered, low-poly parts in place of boxes, so the toon light breaks
 * over a curve into a few clusters rather than flat rectangles. Few sides on purpose: at the world's pixel size eight
 * facets read as round.
 */
import * as THREE from 'three';

const cache = new Map<string, THREE.BufferGeometry>();
const geo = (key: string, make: () => THREE.BufferGeometry) => cache.get(key) ?? (cache.set(key, make()), cache.get(key)!);

function place(parent: THREE.Object3D, g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0): THREE.Mesh {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.rotation.set(rx, ry, rz);
  m.castShadow = !(mat as THREE.MeshBasicMaterial).isMeshBasicMaterial;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/** A tapering tube, `top` and `bottom` radii, `h` tall, centred at (x, y, z); `flat` squeezes it front to back. */
export function tube(parent: THREE.Object3D, top: number, bottom: number, h: number, mat: THREE.Material, x: number, y: number, z: number, flat = 1, rx = 0, rz = 0): THREE.Mesh {
  return place(parent, geo(`t${top}:${bottom}:${h}`, () => new THREE.CylinderGeometry(top, bottom, h, 8)), mat, x, y, z, 1, 1, flat, rx, 0, rz);
}

/** A rounded lump (a pauldron, a head, a fist), radii rx, ry, rz. */
export function lump(parent: THREE.Object3D, r: [number, number, number], mat: THREE.Material, x: number, y: number, z: number, rotx = 0, rotz = 0, half = false): THREE.Mesh {
  const g = geo(half ? 'dome' : 'ball', () => new THREE.SphereGeometry(1, 8, half ? 4 : 6, 0, Math.PI * 2, 0, half ? Math.PI / 2 : Math.PI));
  return place(parent, g, mat, x, y, z, r[0], r[1], r[2], rotx, 0, rotz);
}

/** A cone (a spike, an ear, a nose). */
export function spike(parent: THREE.Object3D, r: number, h: number, mat: THREE.Material, x: number, y: number, z: number, rx = 0, rz = 0, sides = 6): THREE.Mesh {
  return place(parent, geo('c' + sides, () => new THREE.ConeGeometry(1, 1, sides)), mat, x, y, z, r, h, r, rx, 0, rz);
}

/** A flat shape (x, y points), `d` deep, stood at (x, y, z): a cloak, a shield, a blade. */
export function slab(parent: THREE.Object3D, pts: [number, number][], d: number, mat: THREE.Material, x: number, y: number, z: number, rx = 0): THREE.Mesh {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return place(parent, g, mat, x, y, z, 1, 1, 1, rx);
}
