/**
 * The Rogue's dash as a blur (Kyle, 2026-11-30: "Rogue dash looks like he's skating ... I want it a blur forwards
 * quickly"): streaks of motion along the path he's just covered, at the heights of his head, shoulders, hips and knees,
 * the nearest ends drawn in close behind him, the far ends ragged; they hang a moment after he stops and fade.
 * Drawing only: from where he stood when the dash began (lastRollAt) to where he is. actors3d.ts calls `track` for each
 * hero, `step` once a frame (view3d.ts).
 */
import * as THREE from 'three';
import type { Hero } from '../../sim/types';
import { WEAPONS } from '../../shared/tuning';

/** The streaks' heights (world units), how pale each, and how long they hang once he's stopped (s). */
const ROWS = [1.32, 1.08, 0.82, 0.56, 0.3], SHADE = [0xe8ecf2, 0xc8ced8, 0xdde2ea, 0xa8b0bc, 0x8c94a0], HANG = 0.22;

class Blur {
  from = new THREE.Vector3();
  to = new THREE.Vector3();
  key = -1;
  endAt = 0;
  seen = 0;
  readonly lines = ROWS.map((_, i) => {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: SHADE[i], transparent: true, depthWrite: false }));
    l.frustumCulled = false;
    return l;
  });
}

export class DashFx {
  readonly group = new THREE.Group();
  private blurs = new Map<string, Blur>();
  private fwd = new THREE.Vector3();

  /** A hero this frame, at (x, ground, y), scaled `s`: while dashing, the path behind him streaks. */
  track(h: Hero, x: number, up: number, y: number, s: number, now: number): void {
    const dashing = h.act === 'roll' && WEAPONS[h.weapon]?.dodge.kind === 'dash';
    let b = this.blurs.get(h.id);
    if (!dashing && !b) return;
    if (!b) this.blurs.set(h.id, (b = new Blur())), this.group.add(...b.lines);
    b.seen = now;
    if (dashing) {
      if (b.key !== h.lastRollAt) (b.key = h.lastRollAt), b.from.set(x, up, y);
      b.to.set(x, up, y);
      b.endAt = now;
    }
    const left = 1 - (now - b.endAt) / HANG, d = b.from.distanceTo(b.to);
    b.lines.forEach((l, i) => {
      l.visible = left > 0 && d > 0.3;
      if (!l.visible) return;
      // Each from a little short of him back along the path, the far end ragged, the nearest pulled in as it fades.
      this.fwd.subVectors(b!.to, b!.from).normalize();
      const near = 0.25 + (1 - left) * d * 0.6, far = d * (0.55 + ((i * 37) % 10) / 22);
      const pos = l.geometry.getAttribute('position') as THREE.BufferAttribute, hy = up + ROWS[i] * s;
      pos.setXYZ(0, b!.to.x - this.fwd.x * near, hy, b!.to.z - this.fwd.z * near);
      pos.setXYZ(1, b!.to.x - this.fwd.x * Math.max(near + 0.1, far), hy, b!.to.z - this.fwd.z * Math.max(near + 0.1, far));
      pos.needsUpdate = true;
      (l.material as THREE.LineBasicMaterial).opacity = 0.85 * left;
    });
  }

  /** Once a frame: blurs of heroes gone from view go. */
  step(now: number): void {
    for (const [id, b] of this.blurs) if (now - b.seen > 0.5) (this.group.remove(...b.lines), this.blurs.delete(id));
  }
}
