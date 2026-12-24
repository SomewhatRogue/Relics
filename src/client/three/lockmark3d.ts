/**
 * The ring under the foe you are aiming at. In the low view (client/aiming.ts MARK) it is one of three modelled rings
 * whose shape says whether you reach it, gold when you locked on and pale when it was marked for you, about as big on the
 * screen however far off it lies (aimring3d.ts). Elsewhere, as before, a gold ring breathing under a Mage's chosen foe
 * (client/targetlock.ts). Drawing only.
 */
import * as THREE from 'three';
import type { Reads } from '../aimreach';
import { LOCK, MARK } from '../targetlock';
import { LOCKED, MARKED, ringPaint, ringShape } from './aimring3d';
import { G } from './mats';
import type { Enemy } from '../../sim/types';

/** Far off the eye is so low that a ring on the ground is a line: its back is lifted till it is seen at least this steeply (radians). */
const OPEN = 0.31;
/** The ring from its middle to its ridge: a body and this much more (tiles), and never less than this share of how far off the eye is. `lands`: how it settles as it moves to another: from this many times its size, in this long (s). */
const SIZE = { more: 0.42, far: 0.036 }, LANDS = { from: 1.45, time: 0.14 };

export class LockMark {
  readonly group = new THREE.Group();
  private ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 28), G(0xffd27a, 0.2));
  private inner = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.66, 24), G(0xfff0c0, 0.5));
  private low = new THREE.Group();
  private rings: { k: Reads; hard: boolean; mesh: THREE.Mesh }[] = [];
  private on = { id: null as number | null, at: 0 };

  constructor() {
    for (const m of [this.ring, this.inner]) (m.rotation.x = -Math.PI / 2), this.group.add(m);
    this.group.add(this.low);
    this.group.visible = this.low.visible = false;
  }

  /** Each frame. `up`: the ground's height at a spot; `at`: where a foe is drawn; `eye`: the low view's camera, or null in the others. */
  update(enemies: Enemy[], up: (x: number, y: number) => number, now: number, at: (e: Enemy) => [number, number], eye: THREE.Vector3 | null): void {
    const id = eye ? MARK.id : LOCK.id, e = id === null ? undefined : enemies.find((x) => x.id === id && x.act !== 'dead');
    this.group.visible = !!e;
    if (!e) return void (this.on.id = null);
    (this.low.visible = !!eye), (this.ring.visible = this.inner.visible = !eye);
    if (eye) return this.lay(e, up, now, at(e), eye);
    const r = e.radius + 0.3 + Math.sin(now * 5) * 0.05;
    this.group.position.set(e.x, up(e.x, e.y) + 0.03, e.y);
    this.group.rotation.set(0, 0, 0);
    this.ring.scale.setScalar(r), this.inner.scale.setScalar(r), (this.inner.rotation.z = now * 1.5);
  }

  private lay(e: Enemy, up: (x: number, y: number) => number, now: number, [x, y]: [number, number], eye: THREE.Vector3): void {
    if (!this.rings.length) {
      const paint = ringPaint();
      for (const k of ['in', 'far', 'close'] as const) for (const hard of [true, false]) {
        const mesh = new THREE.Mesh(ringShape(k, hard ? LOCKED : MARKED), paint);
        this.rings.push({ k, hard, mesh }), this.low.add(mesh);
      }
    }
    if (this.on.id !== e.id) this.on = { id: e.id, at: now };
    for (const q of this.rings) q.mesh.visible = q.k === MARK.reads && q.hard === MARK.hard;
    const h = up(x, y), off = Math.hypot(eye.x - x, eye.y - h, eye.z - y), lands = Math.max(0, 1 - (now - this.on.at) / LANDS.time);
    const r = Math.max(e.radius + SIZE.more, off * SIZE.far) * (1 + (LANDS.from - 1) * lands);
    // (Laid along the slope it is on, but never edge on to the eye.)
    const lean = Math.atan((up(x, y - r) - up(x, y + r)) / (2 * r)), seen = Math.asin(Math.min(1, (eye.y - h) / off));
    const tip = Math.max(lean, OPEN - seen);
    // (Lifted at the back, not dug in at the front.)
    this.group.position.set(x, h + 0.02 + Math.sin(tip - lean) * r, y);
    this.group.rotation.set(tip, 0, Math.atan((up(x + r, y) - up(x - r, y)) / (2 * r)));
    this.low.scale.setScalar(r);
  }
}
