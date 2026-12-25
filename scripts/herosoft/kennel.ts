// A hound played through its beats for soft.ts: what the room says of it (`d`), its play (`mood`), its own idle, how fast it goes.
import * as THREE from 'three';
import { CrispHounds } from '../../src/client/three/crisp/crisphounds';
type Shoot = (x: number, y: number, yaw: number, group: THREE.Object3D) => { px: Uint8Array; tris: number };
export function playHound(r: any, shoot: Shoot, put: (i: number, px: Uint8Array, st: string) => void): void {
  const group = new THREE.Group(), hounds = new CrispHounds(group, { lights: null }), end = Math.max(...r.cells.map((c: any) => c.t)), T0 = 100;
  let y = 0, from = 0, state = 'heel';
  for (let n = 0; n <= Math.round(end * 60); n++) {
    const t = n / 60, b = r.beats.filter((q: any) => q.t <= t + 1e-6).pop();
    if ((b.d?.state ?? 'heel') !== state) (state = b.d?.state ?? 'heel'), (from = t);
    y -= (b.v ?? 0) / 60;
    const d: any = { x: 0, y, fx: 0, fy: -1, state, target: 0, t: t - from, next: 0, back: 0, bites: 0, moving: !!b.v, ...b.d };
    hounds.begin(), hounds.put('d', r.look, { x: 0, y, d, mood: b.mood, seed: 7, own: d }, T0 + t, 0, b.her ? { h: { fx: 0, fy: -1 } as any, x: b.her[0], y: y + b.her[1] } : undefined), hounds.end();
    r.cells.forEach((c: any, i: number) => { if (Math.abs(c.t - t) > 1 / 120) return; const at = group.children[0].position, { px, tris } = shoot(at.x, at.z, c.yaw, group); put(i, px, tris + 't'); });
  }
}
