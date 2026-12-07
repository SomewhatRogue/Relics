/**
 * What some deaths leave in 2.5D (Kyle, 2026-12-07: the last of the old flat sprites): eaten, a dark stain with the
 * bones in it; burned to ash, a low grey heap with embers winking out; a spider nest gone, a bigger heap of its ash.
 * cards3d.ts draws nothing for these in route 1. Kept while the body would be, sinking at the end with it. Drawing only.
 */
import * as THREE from 'three';
import type { ArenaRoom } from '../../sim/room';
import { Pool } from './pool3d';
import { G, M } from './mats';

const STAIN = M(0x4a0a0a), STAIN2 = M(0x5a0c0c), BONE = M(0xd8d0b0), ASH = M(0x6a6670), ASH_TOP = M(0x8a8690), EMBER = G(0xff6a20, 0);
const BOX = new THREE.BoxGeometry(1, 1, 1);

const slab = (root: THREE.Object3D, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) => {
  const m = new THREE.Mesh(BOX, mat);
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  root.add(m);
  return m;
};

/** True for a death this module draws (and cards3d.ts then doesn't). */
export const remainsOf = (e: ArenaRoom['enemies'][number]): 'eaten' | 'ash' | null =>
  e.act !== 'dead' ? null : e.eaten ? 'eaten' : e.ashed || (e.kind === 'nest' && e.death !== 'shatter' && e.death !== 'drown') ? 'ash' : null;

export class Remains {
  readonly group = new THREE.Group();
  private pool = new Pool<{ root: THREE.Object3D }>(this.group);

  update(room: ArenaRoom, now: number): void {
    this.pool.begin();
    for (const e of room.enemies) {
      const kind = remainsOf(e), left = e.actDur - e.actT;
      if (!kind || left <= 0) continue;
      const big = e.kind === 'butcher' || e.kind === 'nest', r = this.pool.get('r' + e.id, kind + (big ? 'B' : ''), () => (kind === 'eaten' ? eaten(big, e.id) : ash(big, e.id)));
      r.root.position.set(e.x, left < 0.8 ? -0.2 * (1 - left / 0.8) : 0, e.y);
      // Embers winking out one by one as it cools.
      if (kind === 'ash') (r.root.userData.embers as THREE.Mesh[]).forEach((m, i) => (m.visible = Math.floor(now * 3 + i * 1.7) % 4 !== 0 && e.actT < 6 + i * 2));
    }
    this.pool.end();
  }
}

function eaten(big: boolean, id: number): { root: THREE.Object3D } {
  const root = new THREE.Group(), w = big ? 0.75 : 0.55;
  slab(root, STAIN, w, 0.02, w * 0.6, 0, 0.01, 0, (id % 5) * 0.4);
  slab(root, STAIN2, w * 0.6, 0.025, w * 0.35, 0.05, 0.015, 0.02, (id % 3) * 0.7);
  // The bones: a long one, a short one, a knob.
  slab(root, BONE, 0.28, 0.04, 0.05, -0.08, 0.04, 0.03, 0.5 + (id % 4) * 0.3);
  slab(root, BONE, 0.16, 0.04, 0.05, 0.12, 0.04, -0.06, -0.7);
  slab(root, BONE, 0.07, 0.06, 0.07, 0.02, 0.05, 0.1);
  return { root };
}

function ash(big: boolean, id: number): { root: THREE.Object3D } {
  const root = new THREE.Group(), w = big ? 0.85 : 0.6;
  slab(root, ASH, w, 0.08, w * 0.7, 0, 0.04, 0, (id % 5) * 0.3);
  slab(root, ASH_TOP, w * 0.6, 0.07, w * 0.45, 0.03, 0.1, 0.02, (id % 3) * 0.5);
  const embers = [-0.15, 0.05, 0.18].map((x, i) => slab(root, EMBER, 0.04, 0.03, 0.04, x * w * 1.4, 0.13 + (i % 2) * 0.02, (i - 1) * 0.08));
  root.userData.embers = embers;
  return { root };
}
