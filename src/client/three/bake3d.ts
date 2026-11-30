/**
 * Route 1's figures fused for the phone (`?route1`): a model built from dozens of small parts is dozens of draws, three
 * times over (lit, shadow, seen through walls). Here every pivot's own lit parts become one mesh with its colours in
 * the vertices, so a knight is about fifteen draws, not eighty; pivots stay, so posing is unchanged. Unlit parts (eyes,
 * the visor slit) and anything marked `keep` (the blade's trail) stay as they are.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { KV } from './pixmat';

/** A look's colours (looks3d.ts): while set, a part of colour `from` is fused as `to`. */
let swap: ReadonlyMap<number, number> | null = null;
/** Build with a look's colour swap in force (looks3d.ts). */
export function withSwap<T>(m: ReadonlyMap<number, number> | null, make: () => T): T {
  swap = m;
  try {
    return make();
  } finally {
    swap = null;
  }
}

export function bake(root: THREE.Object3D): void {
  const groups: THREE.Object3D[] = [];
  root.traverse((o) => void (o.children.some(fusable) && groups.push(o)));
  for (const g of groups) {
    const parts = g.children.filter(fusable) as THREE.Mesh[], geos: THREE.BufferGeometry[] = [];
    let shadow = false;
    for (const m of parts) {
      m.updateMatrix();
      const geo = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix);
      for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
      if (!geo.getAttribute('normal')) geo.computeVertexNormals();
      const c0 = (m.material as THREE.MeshLambertMaterial).color, to = swap?.get(c0.getHex()), c = to === undefined ? c0 : new THREE.Color(to), n = geo.getAttribute('position').count, rgb = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) rgb.set([c.r, c.g, c.b], i * 3);
      geo.setAttribute('color', new THREE.BufferAttribute(rgb, 3));
      geos.push(geo);
      shadow ||= m.castShadow;
      g.remove(m);
    }
    const merged = mergeGeometries(geos);
    geos.forEach((x) => x.dispose());
    if (!merged) continue;
    const one = new THREE.Mesh(merged, KV);
    one.castShadow = shadow;
    g.add(one);
  }
}

function fusable(o: THREE.Object3D): boolean {
  const m = o as THREE.Mesh;
  return !!m.isMesh && !m.userData.keep && m.material instanceof THREE.MeshLambertMaterial;
}
