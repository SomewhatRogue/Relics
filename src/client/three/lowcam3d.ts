/** The low view's camera (../lowview.ts): behind and above your hero, facing the way the land goes, never turning. */
import * as THREE from 'three';
import { easing, lowMix, nextLift } from '../lowview';
import { LongView } from './longview3d';

export const LOW_NEAR = 1, LOW_FAR = 260;
const RAD = Math.PI / 180;
/** Depth in tiles from what the depth texture holds. */
export const lowDepth = (z: number): number => (LOW_NEAR * LOW_FAR) / (LOW_FAR - z * (LOW_FAR - LOW_NEAR));

/** For the shaders: x 1 while the low view is on, y how fast the ground runs away a pixel at a tile's depth, z and w where the haze begins and is full. */
export const LOWU = { uLow: { value: new THREE.Vector4(0, 0, 34, 150) }, uHaze: { value: new THREE.Color(0.2, 0.22, 0.26) } };
/** For what hides your hero (seefade.ts): the hero from the eye (xyz) and w 1 while on; the world's up from the eye, w the eye's height; and where the eye (xy) and the hero (zw) stand on the map. */
export const SEEU = { uSeeAt: { value: new THREE.Vector4() }, uSeeUp: { value: new THREE.Vector4(0, 1, 0, 0) }, uSeeLine: { value: new THREE.Vector4() } };

export class LowCam {
  readonly cam = new THREE.PerspectiveCamera(46, 1, LOW_NEAR, LOW_FAR);
  lift = 0;
  /** Down the arrow, while your Ranger's long draw is up (longview3d.ts). */
  readonly long = new LongView();
  /** Pixels drawn for each of the view's own (view3d.ts `fine`). */
  fine = 1;
  private at = new THREE.Vector3();
  private fresh = true;
  private v = new THREE.Vector3();

  reset(): void {
    (this.fresh = true), (this.lift = 0), this.long.reset();
  }

  /** x, z: your hero. ground: the ground's height under them. want: how much to lift, 0 to 1. */
  update(x: number, ground: number, z: number, want: number, W: number, H: number, dt: number, shake: number, under: (x: number, z: number) => number = () => -99): void {
    const c = this.cam, at = this.at;
    this.lift = nextLift(this.lift, this.long.lift(want), dt);
    const n = this.long.see(lowMix(W, H, this.lift), W, H, dt);
    if (this.fresh) at.set(x, ground, z), (this.fresh = false);
    at.x += (x - at.x) * easing(6, dt), (at.y += (ground - at.y) * easing(3, dt)), (at.z += (z - at.z) * easing(6, dt));
    (c.fov = n.fov), (c.aspect = W / H), c.updateProjectionMatrix();
    (c.projectionMatrix.elements[9] -= n.rise), (c.projectionMatrix.elements[8] += n.across);
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const j = shake > 0.2 ? shake * 0.02 : 0;
    c.position.set(at.x + n.x + (Math.random() - 0.5) * j, at.y + n.up + (Math.random() - 0.5) * j, at.z + n.z + n.behind);
    // (Coming down a hill, the ground behind your hero stands higher than they do: the lens keeps clear of it.)
    c.position.y = Math.max(c.position.y, under(at.x + n.x, at.z + n.z + n.behind) + 2.6);
    c.rotation.set(-n.down * RAD, 0, 0, 'YXZ');
    c.updateMatrixWorld();
    LOWU.uLow.value.x = 1;
    LOWU.uLow.value.y = 1 / (n.up * ((H * this.fine) / 2 / Math.tan((n.fov * RAD) / 2)));
    this.v.set(x, ground + 1.3, z).applyMatrix4(c.matrixWorldInverse);
    SEEU.uSeeAt.value.set(this.v.x, this.v.y, this.v.z, 1);
    SEEU.uSeeLine.value.set(c.position.x, c.position.z, x, z);
    this.v.set(0, 1, 0).transformDirection(c.matrixWorldInverse);
    SEEU.uSeeUp.value.set(this.v.x, this.v.y, this.v.z, c.position.y - ground);
  }

  /** The other camera is on: the shaders go back to it. */
  off(): void {
    (LOWU.uLow.value.x = 0), (SEEU.uSeeAt.value.w = 0);
  }

  /** The floor under a point of the screen (0 to 1 across and down), at height `up`; nothing at or over the horizon. */
  floor(sx: number, sy: number, up: number): [number, number] | null {
    const o = this.cam.position, d = this.v.set(sx * 2 - 1, 1 - sy * 2, 0.5).unproject(this.cam).sub(o);
    if (d.y > -1e-4) return null;
    const k = (up - o.y) / d.y;
    return [o.x + d.x * k, o.z + d.z * k];
  }
}

/** Figures too far off to matter, hidden for one frame's drawing (the caller shows them again): the low view looks down the whole land, and they were most of what it drew. */
export function farHidden(groups: readonly THREE.Object3D[], hero: [number, number] | null, reach = 46): THREE.Object3D[] {
  const out: THREE.Object3D[] = [];
  if (hero) for (const g of groups) for (const o of g.children) {
    const p = o.position;
    // (One left at the origin is placed by its bones or its parts, so where it stands isn't known here.)
    if (o.visible && (p.x || p.z) && Math.hypot(p.x - hero[0], p.z - hero[1]) > reach) (o.visible = false), out.push(o);
  }
  return out;
}
