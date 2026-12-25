/**
 * Things that come and go (goblins, heroes, arrows, drops) kept by key: made the first frame they're
 * seen, rebuilt when their look changes, removed the first frame they're not. One pool per kind.
 */
import type * as THREE from 'three';

/** Taken off the map for good: what it held on the graphics card goes with it (a shape something else still uses is simply sent again). Its paints stay: letting the last of one go has the next figure stop to build it again. */
export function letGo(root: THREE.Object3D): void {
  root.parent?.remove(root);
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    m.geometry?.dispose?.();
    m.skeleton?.dispose?.();
  });
}

export class Pool<T extends { root: THREE.Object3D }> {
  private live = new Map<string, { v: T; look: string; seen: number }>();
  private frame = 0;

  constructor(private parent: THREE.Object3D) {}

  begin(): void {
    this.frame++;
  }

  get(key: string, look: string, make: () => T): T {
    let e = this.live.get(key);
    if (e && e.look !== look) letGo(e.v.root), (e = undefined);
    if (!e) {
      e = { v: make(), look, seen: 0 };
      this.parent.add(e.v.root);
      this.live.set(key, e);
    }
    e.seen = this.frame;
    e.v.root.visible = true;
    return e.v;
  }

  /** Already made, and with this look (else `get` makes it now, which can take a while). */
  has(key: string, look: string): boolean {
    return this.live.get(key)?.look === look;
  }

  /** Drop everything not asked for this frame. */
  end(): void {
    for (const [k, e] of this.live) if (e.seen !== this.frame) letGo(e.v.root), this.live.delete(k);
  }

  clear(): void {
    for (const e of this.live.values()) letGo(e.v.root);
    this.live.clear();
  }
}

/** Just a mesh or group to keep in a pool. */
export interface Held { root: THREE.Object3D }
