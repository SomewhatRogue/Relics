/**
 * Route 1's shapes (knight3d.ts, gob3d.ts): tapered, faceted parts in place of boxes. Cut angular on purpose (Kyle,
 * 2026-11-29: bodies and heads read "weirdly circular"; he wants "dynamic pixels"): a limb a six-sided prism turned
 * so an edge faces front (lit side and shadow side split down it, as a pixel artist shades a limb), a head or fist a
 * twenty-faced gem, so the three-band light breaks into crisp planes rather than a smooth ball.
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
  return place(parent, geo(`t${top}:${bottom}:${h}`, () => new THREE.CylinderGeometry(top, bottom, h, 6).rotateY(Math.PI / 6)), mat, x, y, z, 1, 1, flat, rx, 0, rz);
}

/** A rounded lump (a pauldron, a head, a fist), radii rx, ry, rz. */
export function lump(parent: THREE.Object3D, r: [number, number, number], mat: THREE.Material, x: number, y: number, z: number, rotx = 0, rotz = 0, half = false): THREE.Mesh {
  const g = geo(half ? 'dome' : 'ball', () => (half ? new THREE.SphereGeometry(1, 6, 2, 0, Math.PI * 2, 0, Math.PI / 2) : new THREE.IcosahedronGeometry(1, 0)));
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
