/**
 * The town's animals in 2.5D as small 3D figures (Kyle, 2026-12-07: the last of the old flat sprites), in place of
 * their cards: hens and the cock scratching and pecking, wings going when you scatter them; the duck and her
 * ducklings in file, low in the water when they swim; the cat sat on the crates, its tail flicking and its head
 * turning to you; pigeons pecking, wings beating as they clatter up. What each does is ../townbeasts.ts's (`is`);
 * cards3d.ts hands them over (`BEASTS3D`). Low and blocky, three or four shades each. Drawing only.
 */
import * as THREE from 'three';
import type { BeastIs } from '../townbeasts';
import { Pool } from './pool3d';
import { M } from './mats';

/** This frame's animals: where (tiles), how high, and what each is doing. */
export const BEASTS3D: { key: string; x: number; y: number; up: number; is: BeastIs }[] = [];

const BOX = new THREE.BoxGeometry(1, 1, 1);
const SIZE: Record<BeastIs['kind'], number> = { hen: 1.8, cock: 1.8, pigeon: 1.6, duck: 1.7, duckling: 1.7, cat: 1.5 };
const box = (p: THREE.Object3D, col: number, w: number, h: number, d: number, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(BOX, M(col));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  p.add(m);
  return m;
};
const pivot = (p: THREE.Object3D, x: number, y: number, z: number) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
};

interface Critter { root: THREE.Group; body: THREE.Group; head?: THREE.Group; wings?: THREE.Group[]; tail?: THREE.Group }

function bird(kind: 'hen' | 'cock' | 'pigeon'): Critter {
  const root = new THREE.Group(), body = pivot(root, 0, 0.1, 0), s = kind === 'pigeon' ? 0.75 : 1;
  const [main, dark] = kind === 'cock' ? [0x7a3a22, 0x3a2a24] : kind === 'hen' ? [0xa08060, 0x7a5e44] : [0x7a7a86, 0x5a5a66];
  box(body, main, 0.16 * s, 0.12 * s, 0.22 * s, 0, 0.04, 0);
  box(body, kind === 'cock' ? 0x2a4a3a : dark, 0.1 * s, 0.12 * s, 0.06 * s, 0, 0.1 * s, -0.12 * s);
  const head = pivot(body, 0, 0.1 * s, 0.1 * s);
  box(head, main, 0.08 * s, 0.08 * s, 0.08 * s, 0, 0.03, 0.02);
  box(head, 0xc8a040, 0.03, 0.03, 0.04 * s, 0, 0.02, 0.08 * s);
  if (kind !== 'pigeon') box(head, 0xb8322a, 0.02, 0.04, 0.05, 0, 0.08, 0.01);
  const wings = [-1, 1].map((sd) => {
    const w = pivot(body, sd * 0.08 * s, 0.08 * s, 0);
    box(w, dark, 0.02, 0.07 * s, 0.14 * s, sd * 0.01, -0.03, 0);
    return w;
  });
  box(root, 0xc8a040, 0.02, 0.1, 0.02, -0.03, 0.05, 0), box(root, 0xc8a040, 0.02, 0.1, 0.02, 0.03, 0.05, 0);
  return { root, body, head, wings };
}

function duck(small: boolean): Critter {
  const root = new THREE.Group(), body = pivot(root, 0, 0.04, 0), s = small ? 0.5 : 1, main = small ? 0xc8b060 : 0x8a7a5a;
  box(body, main, 0.16 * s, 0.1 * s, 0.24 * s, 0, 0.05 * s, 0);
  if (!small) box(body, 0x3a4a6a, 0.17, 0.03, 0.06, 0, 0.07, -0.02);
  const head = pivot(body, 0, 0.12 * s, 0.1 * s);
  box(head, small ? main : 0x4a3a2a, 0.08 * s, 0.09 * s, 0.08 * s, 0, 0.02, 0);
  box(head, 0xc88a30, 0.05 * s, 0.025, 0.06 * s, 0, 0, 0.06 * s);
  return { root, body, head };
}

function cat(seed: number): Critter {
  const root = new THREE.Group(), body = pivot(root, 0, 0, 0), [main, dark] = seed % 2 ? [0x2a2420, 0x16120f] : [0xb07a40, 0x7a5228];
  box(body, main, 0.16, 0.2, 0.2, 0, 0.1, -0.02);
  box(body, main, 0.05, 0.12, 0.05, -0.05, 0.06, 0.08), box(body, main, 0.05, 0.12, 0.05, 0.05, 0.06, 0.08);
  const head = pivot(body, 0, 0.22, 0.04);
  box(head, main, 0.14, 0.11, 0.11, 0, 0.04, 0);
  box(head, dark, 0.03, 0.04, 0.03, -0.045, 0.11, 0), box(head, dark, 0.03, 0.04, 0.03, 0.045, 0.11, 0);
  box(head, 0xc8d040, 0.025, 0.02, 0.01, -0.03, 0.05, 0.056), box(head, 0xc8d040, 0.025, 0.02, 0.01, 0.03, 0.05, 0.056);
  const tail = pivot(body, 0, 0.03, -0.12);
  box(tail, dark, 0.03, 0.03, 0.2, 0, 0, -0.09);
  return { root, body, head, tail };
}

const make = (is: BeastIs): Critter => (is.kind === 'duck' || is.kind === 'duckling' ? duck(is.kind === 'duckling') : is.kind === 'cat' ? cat(is.seed ?? 0) : bird(is.kind));

export class TownBeasts3d {
  readonly group = new THREE.Group();
  private pool = new Pool<Critter>(this.group);

  update(level: (x: number, y: number) => number, now: number): void {
    this.pool.begin();
    BEASTS3D.forEach((b, i) => {
      const is = b.is, c = this.pool.get(b.key, is.kind + (is.kind === 'cat' ? (is.seed ?? 0) % 2 : ''), () => make(is));
      c.root.position.set(b.x, level(b.x, b.y) + b.up, b.y);
      // (Sized to the flat ones they replace: a hen about two fifths of a tile.)
      c.root.scale.setScalar(SIZE[is.kind]);
      c.root.rotation.y = is.fx >= 0 ? Math.PI / 2 : -Math.PI / 2;
      if (c.head) c.head.rotation.set(is.peck ? 0.9 : 0, 0, 0);
      if (c.wings) {
        const beat = is.fly ? Math.sin(now * 28 + i) * 1.1 : is.flap ? 0.9 : 0.1;
        c.wings[0].rotation.z = beat, c.wings[1].rotation.z = -beat;
      }
      if (is.kind === 'duck' || is.kind === 'duckling') c.body.position.y = is.wet ? -0.03 : 0.04 + Math.abs(Math.sin(now * 9 + i)) * 0.01;
      if (is.kind === 'cat' && c.head && c.tail) {
        // Sat facing the street; the head turns toward you when you're near; the tail flicks.
        c.root.rotation.y = 0;
        c.head.rotation.y = (is.look ?? 0) * 0.8;
        c.tail.rotation.y = Math.sin(now * 2.2 + (is.seed ?? 0)) * 0.5;
      }
    });
    this.pool.end();
  }
}
