/**
 * What every crisp body is: bones under one root, one mesh skinned to them stiffly (each vertex on one bone, so the
 * whole body draws once), its cloth in a second mesh, a trail. A body (crispknight.ts) gives its shape once for all its
 * wearers and says where a pose puts its bones; this looks after the paint, the cloth's steps and the layer.
 */
import * as THREE from 'three';
import { CRISP_LAYER, GRID } from './crispon';
import { Sculpt, V, type Part } from './kit';
import { ClothSet, type Cloth } from './cloth';
import { crispMaterial, wear, type Ramp, type Wear } from './paint';
import type { KP } from './pose';
import { Trail } from './trail';
import { PITCH } from '../camera3d';

const ONE = new THREE.Matrix4(), STEP = 1 / 60, MOST = 4;
const wind = V(), rt = V(), up = V(0, Math.cos(PITCH), -Math.sin(PITCH)), back = V(0, Math.sin(PITCH), Math.cos(PITCH));

/** A body's shape: its bones' names and its sculpted geometry. Made once and kept. */
export interface Shape { bones: readonly string[]; geo: THREE.BufferGeometry }
export function sculpt(bones: readonly string[], paints: readonly Ramp[], make: (p: Record<string, Part>) => void): Shape {
  const s = new Sculpt(paints);
  make(Object.fromEntries(bones.map((b, bone) => [b, { s, bone }])));
  return { bones, geo: s.geometry() };
}

export abstract class CrispBody {
  readonly root = new THREE.Group();
  readonly g: Record<string, THREE.Bone> = {};
  readonly wear: Wear;
  readonly trail: Trail;
  protected cloth: ClothSet | null = null;
  private left = 0;
  private last = { x: 0, y: 0, z: 0, a: 0, on: false };
  private drawn = -1;

  constructor(readonly shape: Shape, paints: readonly Ramp[], tag?: number) {
    this.wear = wear(paints, tag);
    const bones = shape.bones.map((b) => (this.g[b] = new THREE.Bone()));
    const mesh = new THREE.SkinnedMesh(shape.geo, crispMaterial(this.wear));
    this.root.add(...bones);
    mesh.bind(new THREE.Skeleton(bones, bones.map(() => ONE.clone())), ONE);
    this.trail = new Trail(this.wear);
    this.put(mesh), this.put(this.trail.mesh, false);
  }
  private put(m: THREE.Mesh, solid = true): void {
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = solid;
    m.layers.set(CRISP_LAYER);
    this.root.add(m);
  }
  protected dress(all: Cloth[]): void {
    this.cloth = new ClothSet(all);
    this.put(new THREE.Mesh(this.cloth.geo, crispMaterial(this.wear, true)));
  }

  /** Put the bones where this pose has them. */
  abstract pose(p: KP, stowed?: boolean): void;
  /** The blade's two ends in this pose, in the figure's space (for its trail). */
  abstract blade(p: KP, base: THREE.Vector3, tip: THREE.Vector3): void;

  /**
   * Stand the figure at (x, y, z) turned `a`, on the world's pixel grid: its own spot rounded to a world pixel (`k` 1: your
   * hero, whom the camera is snapped to by the same sum, camera3d.ts) or to a crisp one (2: anyone else).
   */
  stand(x: number, y: number, z: number, a: number, scale: number, k: 1 | 2): void {
    rt.set(x, y, z);
    const P = GRID.ppu * k, r = (Math.round(x * P - GRID.ox * k) + GRID.ox * k) / P, u0 = rt.dot(up), u = (Math.round(u0 * P - GRID.oy * k) + GRID.oy * k) / P;
    this.root.position.set(r, 0, 0).addScaledVector(up, u).addScaledVector(back, rt.dot(back));
    this.root.rotation.y = a;
    this.root.scale.setScalar(scale);
  }

  /** The cloth's steps for this frame: `v` how fast he goes (his own units a second), `floor` the ground under him, `still` stood in one place. */
  blow(x: number, y: number, z: number, a: number, now: number, dt: number, v: number, vx: number, vz: number, floor = 0, still = false): void {
    if (!this.cloth) return;
    const l = this.last, s = this.root.scale.x, all = this.cloth.all;
    if (!l.on || dt > 0.5 || Math.hypot(x - l.x, y - l.y, z - l.z) > 1.5) {
      Object.assign(l, { x, y, z, a, on: true });
      for (const c of all) { c.reset(); for (let i = 0; i < 40; i++) c.step(STEP, wind.set(0, 0, -1), floor); }
      return this.cloth.draw();
    }
    this.left = Math.min(MOST * STEP, this.left + dt);
    const n = Math.floor(this.left / STEP + 1e-6);
    if (!n) return;
    this.left -= n * STEP;
    // (What he moved, in his own space as he now stands, shared out over the steps.)
    const da = Math.atan2(Math.sin(a - l.a), Math.cos(a - l.a)), c0 = Math.cos(l.a), s0 = Math.sin(l.a), wx = (x - l.x) / s / n, wz = (z - l.z) / s / n, dx = wx * c0 - wz * s0, dz = wx * s0 + wz * c0, dy = (y - l.y) / s / n;
    const gust = Math.sin(now * 1.7) * Math.sin(now * 0.63 + 1), k = Math.min(1, v / 2);
    wind.set(1.6 + gust * 1.6, 0, -1.2 - gust * 1.4).multiplyScalar(1 - k * 0.7);
    wind.x += -vx * v * 1.1 + Math.sin(now * 9) * 3 * k, (wind.y += (3 + Math.sin(now * 13) * 6) * k), (wind.z += -vz * v * 1.1 + Math.sin(now * 7.3) * 5 * k);
    for (let i = 0; i < n; i++) for (const c of all) c.carry(dx, dy, dz, da / n), c.step(STEP, wind, floor);
    Object.assign(l, { x, y, z, a });
    // (Standing, its pixels change twenty times a second, as the rest of him does.)
    const f = Math.floor(now * 20);
    if (!still || Math.abs(da) > 0.01 || f !== this.drawn) (this.drawn = f), this.cloth.draw();
  }

  dispose(): void {
    this.root.traverse((o) => { const m = o as THREE.SkinnedMesh; if (m.isMesh) (m.material as THREE.Material).dispose(), m.isSkinnedMesh ? m.skeleton.dispose() : m.geometry.dispose(); });
  }
}
