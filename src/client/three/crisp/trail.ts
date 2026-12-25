/**
 * A blade's trail: a crescent in three flat tones, brightest at the edge that cuts and now, thinning behind
 * (docs/mocks/hd-figures/main.ts Smear). It is told where the blade was; it keeps no clock.
 */
import * as THREE from 'three';
import { V, clamp } from './kit';
import { TAG, type Wear } from './paint';

export const TRAIL_N = 14;
const v = V(), b = V(), t = V();
export class Trail {
  readonly mesh: THREE.Mesh;
  private pos = new THREE.BufferAttribute(new Float32Array(TRAIL_N * 9), 3);
  private lum = new THREE.BufferAttribute(new Float32Array(TRAIL_N * 3), 1);
  constructor(w: Wear) {
    const g = new THREE.BufferGeometry(), ix: number[] = [];
    g.setAttribute('position', this.pos), g.setAttribute('lum', this.lum);
    for (let i = 0; i < TRAIL_N - 1; i++) for (const k of [0, 1]) ix.push(i * 3 + k, i * 3 + k + 3, i * 3 + k + 1, i * 3 + k + 1, i * 3 + k + 3, i * 3 + k + 4);
    g.setIndex(ix);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { uLit: w.uLit }, side: THREE.DoubleSide,
      vertexShader: 'attribute float lum; varying float vL; void main(){ vL = lum; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uLit; varying float vL; void main(){ vec3 q = vL > 0.8 ? vec3(1.0, 0.99, 0.94) : vL > 0.45 ? vec3(0.72, 0.79, 0.89) : vec3(0.42, 0.49, 0.62); gl_FragColor = vec4(min(vec3(1.0), q * max(uLit, vec3(0.7))), ${TAG.smear.toFixed(2)}); }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }
  /** `at(k, base, tip)`: the blade's two ends, `k` from the tail (0) to now (1). `rate`: how much of the swing it covers. */
  draw(at: (k: number, base: THREE.Vector3, tip: THREE.Vector3) => void, rate = 1): void {
    let whole = true;
    for (let i = 0; i < TRAIL_N; i++) {
      const k = i / (TRAIL_N - 1), w = 0.12 + 0.75 * k ** 1.5;
      at(k, b, t);
      [0, 0.45, 1].forEach((q, j) => {
        v.copy(t).lerp(b, w * q);
        // (A blow with a number missing, seen once on a friend's page with three playing: no streak that frame, rather than a broken one.)
        if (!Number.isFinite(v.x + v.y + v.z)) (whole = false), v.set(0, 0, 0);
        this.pos.setXYZ(i * 3 + j, v.x, v.y, v.z);
        this.lum.setX(i * 3 + j, (0.25 + 0.75 * k) * (1.15 - 0.75 * q) * clamp(rate, 0.6, 1));
      });
    }
    this.pos.needsUpdate = this.lum.needsUpdate = true;
    this.mesh.visible = whole;
  }
}
