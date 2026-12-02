/**
 * The ring under a Mage's chosen foe (client/targetlock.ts): gold, a little wider than the foe, breathing, on the
 * ground at its feet. Drawing only.
 */
import * as THREE from 'three';
import { LOCK } from '../targetlock';
import { G } from './mats';
import type { Enemy } from '../../sim/types';

export class LockMark {
  readonly group = new THREE.Group();
  private ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 28), G(0xffd27a, 0.2));
  private inner = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.66, 24), G(0xfff0c0, 0.5));

  constructor() {
    for (const m of [this.ring, this.inner]) (m.rotation.x = -Math.PI / 2), this.group.add(m);
    this.group.visible = false;
  }

  /** Each frame: on the chosen foe, at `lift` (its ground's height), or hidden. */
  update(enemies: Enemy[], lift: (e: Enemy) => number, now: number): void {
    const e = LOCK.id === null ? undefined : enemies.find((x) => x.id === LOCK.id && x.act !== 'dead');
    this.group.visible = !!e;
    if (!e) return;
    const r = e.radius + 0.3 + Math.sin(now * 5) * 0.05;
    this.group.position.set(e.x, lift(e) + 0.03, e.y);
    this.ring.scale.setScalar(r), this.inner.scale.setScalar(r), (this.inner.rotation.z = now * 1.5);
  }
}
