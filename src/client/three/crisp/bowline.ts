/** A bowstring: two straight lines from the bow's tips to wherever it is held, one crisp pixel wide at any size (a line, not a rod, so it never breaks up or thickens). Drawn as a trail is, with no dark edge round it. */
import * as THREE from 'three';
import { CRISP_LAYER } from './crispon';
import { TAG, type Wear } from './paint';

export class BowLine {
  readonly line: THREE.Line;
  private pos = new THREE.BufferAttribute(new Float32Array(9), 3);
  constructor(w: Wear) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', this.pos);
    this.line = new THREE.Line(g, new THREE.ShaderMaterial({
      uniforms: { uLit: w.uLit },
      vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uLit; void main(){ gl_FragColor = vec4(vec3(0.86, 0.83, 0.74) * uLit, ${TAG.smear.toFixed(2)}); }`,
    }));
    this.line.frustumCulled = false;
    this.line.layers.set(CRISP_LAYER);
  }
  /** From the top tip, by where it is held, to the bottom one (the figure's space). */
  set(top: THREE.Vector3, at: THREE.Vector3, bottom: THREE.Vector3): void {
    this.pos.setXYZ(0, top.x, top.y, top.z), this.pos.setXYZ(1, at.x, at.y, at.z), this.pos.setXYZ(2, bottom.x, bottom.y, bottom.z);
    this.pos.needsUpdate = true;
  }
  dispose(): void { this.line.geometry.dispose(), (this.line.material as THREE.Material).dispose(); }
}
