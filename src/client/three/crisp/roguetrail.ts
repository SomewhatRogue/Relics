/**
 * What the crisp Rogue's cuts leave in the air: a crescent for each blade that is cutting, and for the claws three thin ones a hand,
 * side by side. The same three flat tones as everyone's (trail.ts), all in one mesh. It is told where the blades were; it keeps no clock.
 */
import * as THREE from 'three';
import { CRISP_LAYER } from './crispon';
import { V } from './kit';
import { TAG, type Wear } from './paint';

/** Most at once (three claws a hand, two hands), and the steps along each. */
const RIBS = 6, N = 14;
const b = V(), t = V(), side = V(), path = Array.from({ length: 2 * N }, () => V());
export class RogueTrail {
  readonly mesh: THREE.Mesh;
  private pos = new THREE.BufferAttribute(new Float32Array(RIBS * N * 9), 3);
  private lum = new THREE.BufferAttribute(new Float32Array(RIBS * N * 3), 1);
  constructor(w: Wear) {
    const g = new THREE.BufferGeometry(), ix: number[] = [];
    g.setAttribute('position', this.pos), g.setAttribute('lum', this.lum);
    for (let r = 0; r < RIBS; r++) for (let i = 0; i < N - 1; i++) for (const k of [0, 1]) { const o = (r * N + i) * 3 + k; ix.push(o, o + 3, o + 1, o + 1, o + 3, o + 4); }
    g.setIndex(ix);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { uLit: w.uLit }, side: THREE.DoubleSide,
      vertexShader: 'attribute float lum; varying float vL; void main(){ vL = lum; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uLit; varying float vL; void main(){ vec3 q = vL > 0.8 ? vec3(1.0, 0.99, 0.94) : vL > 0.45 ? vec3(0.72, 0.79, 0.89) : vec3(0.42, 0.49, 0.62); gl_FragColor = vec4(min(vec3(1.0), q * max(uLit, vec3(0.7))), ${TAG.smear.toFixed(2)}); }`,
    }));
    this.mesh.frustumCulled = this.mesh.visible = false;
    this.mesh.layers.set(CRISP_LAYER);
  }
  /** Claw marks: along the path `at(r, k)` of each hand, three strokes side by side, drawn out to a point at both ends and turned to `eye`, the way to the camera. */
  marks(hands: number, at: (r: number, k: number, tip: THREE.Vector3) => void, eye: THREE.Vector3, gap = 0.15, wide = 0.1): void {
    for (let r = 0; r < hands; r++) for (let i = 0; i < N; i++) at(r, i / (N - 1), path[r * N + i]);
    this.draw(hands * 3, (r, k, base, tip) => {
      const o = Math.floor(r / 3) * N, i = Math.round(k * (N - 1)), c = path[o + i], j = (r % 3) - 1;
      side.copy(path[o + Math.min(N - 1, i + 1)]).sub(path[o + Math.max(0, i - 1)]).cross(eye).normalize();
      const w = wide * (j ? 0.72 : 1) * Math.sin(Math.PI * Math.min(0.84, Math.max(0, (k - 0.1) / 0.9) ** 1.2 * 0.84));
      tip.copy(c).addScaledVector(side, j * gap * (0.7 + 0.3 * k) + w * 0.5), base.copy(tip).addScaledVector(side, -w);
    }, 1, true);
  }
  /** `ribs` of them; `at(r, k, base, tip)`: blade `r`'s two ends, `k` from the tail (0) to now (1). `fat`: how much of the blade a crescent takes at its widest. */
  draw(ribs: number, at: (r: number, k: number, base: THREE.Vector3, tip: THREE.Vector3) => void, fat = 0.87, even = false): void {
    for (let r = 0; r < ribs; r++) for (let i = 0; i < N; i++) {
      const k = i / (N - 1), w = even ? fat : fat * (0.14 + 0.86 * k ** 1.4), o = (r * N + i) * 3;
      at(r, k, b, t);
      for (let j = 0; j < 3; j++) {
        const q = j * 0.5 * w;
        this.pos.setXYZ(o + j, t.x + (b.x - t.x) * q, t.y + (b.y - t.y) * q, t.z + (b.z - t.z) * q), this.lum.setX(o + j, (0.3 + 0.7 * k) * (1.15 - 0.36 * j));
      }
    }
    this.pos.needsUpdate = this.lum.needsUpdate = true;
    (this.mesh.geometry as THREE.BufferGeometry).setDrawRange(0, ribs * (N - 1) * 12), (this.mesh.visible = true);
  }
}
