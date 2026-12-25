/** The ring of stars round the head of a hero who is stunned (or hung by the ankle, wherever his head then is): four small cut ones, their points turning, on twelfths of a second. (Today's figure's are white boxes.) */
import * as THREE from 'three';
import { CRISP_LAYER } from './crispon';
import { Sculpt, cut } from './kit';
import { crispMaterial, wear, type Ramp, type Wear } from './paint';

const STAR: Ramp = { t: [0x8a5a18, 0xc28a2c, 0xf2c454, 0xffe08a, 0xfff4cc], metal: true, rim: 0xc28a2c };
const PAINTS: readonly Ramp[] = [STAR], MANY = 4, ROUND = 0.3, OVER = 0.16;
const POINTS = Array.from({ length: 8 }, (_, i): [number, number] => { const a = (i * Math.PI) / 4, r = i % 2 ? 0.024 : 0.068; return [Math.sin(a) * r, Math.cos(a) * r]; });

export class Dizzy {
  readonly mesh: THREE.Mesh;
  private static made: THREE.BufferGeometry | null = null;
  constructor(body: Wear) {
    const w: Wear = { ...body, tPaint: wear(PAINTS).tPaint, uFl: { value: 0 }, uFlBone: { value: -9 } };
    Dizzy.made ??= (() => {
      const s = new Sculpt(PAINTS), p = { s, bone: 0 };
      for (let i = 0; i < MANY; i++) { const a = (i / MANY) * Math.PI * 2; cut(p, STAR, POINTS, 0.02, [Math.sin(a) * ROUND, i % 2 ? 0.05 : 0, Math.cos(a) * ROUND], [0, a, i], 0.006); }
      return s.geometry();
    })();
    this.mesh = new THREE.Mesh(Dizzy.made, crispMaterial(w, true));
    (this.mesh.frustumCulled = false), this.mesh.layers.set(CRISP_LAYER);
  }
  /** Round the crown of `head` (its bone: up is its own up, whichever way that is). */
  set(head: THREE.Bone, now: number, hung: boolean): void {
    const t = Math.floor(now * 12) / 12;
    this.mesh.position.set(0, 0.3 + (hung ? 0 : OVER), 0).applyMatrix4(head.matrix);
    if (hung) this.mesh.position.y -= OVER;
    this.mesh.rotation.set(0.14 * Math.sin(t * 2.1), t * 3.4, 0.14 * Math.cos(t * 2.1));
  }
  dispose(): void { (this.mesh.material as THREE.Material).dispose(); }
}
