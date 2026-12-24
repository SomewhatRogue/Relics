/**
 * A pool of flat facets drawn in one go: every triangle is an instance, three corners and a tone, written afresh each
 * frame into the same arrays (nothing is made while it plays). `solid`: things that stand and fly, one tone, no blending,
 * their own depth; the alpha says "no outline, no glow" (post.ts), so they stay the shapes they were cut to. A tone's
 * share under 255 is a dither (smoke). `ground`: what lies flat (shadows, scorch, rime), laid over the floor, its glow kept.
 */
import * as THREE from 'three';

const VERT = 'attribute vec3 a, b, c; attribute vec4 tone; varying vec4 vT; void main(){ vT = tone; gl_Position = projectionMatrix * viewMatrix * vec4(a * position.x + b * position.y + c * position.z, 1.0); }';
/** Just under what the outline pass takes for a surface, clear of the pixel characters' own tag. */
const PLAIN = 0.97;
const SOLID = `varying vec4 vT; float b2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
void main(){ if (vT.a < 0.99 && b2(gl_FragCoord.xy * 0.5) * 0.25 + b2(gl_FragCoord.xy) >= vT.a) discard; gl_FragColor = vec4(vT.rgb, vT.a > 0.998 ? ${PLAIN} : vT.a > 0.99 ? 1.0 : ${PLAIN}); }`;
/** A tone's share for a hard thing (ice): the outline pass gives it its dark edge, as it does the world's own. */
export const EDGED = 254;
const GROUND = 'varying vec4 vT; void main(){ gl_FragColor = vT; }';

export class Facets {
  readonly mesh: THREE.Mesh;
  n = 0;
  private g = new THREE.InstancedBufferGeometry();
  private pos: Float32Array;
  private tone: Uint8Array;
  private bp: THREE.InstancedInterleavedBuffer;
  private bt: THREE.InstancedBufferAttribute;
  private rp = { start: 0, count: 0 };
  private rt = { start: 0, count: 0 };

  constructor(readonly max: number, ground: boolean, order: number) {
    this.pos = new Float32Array(max * 9), this.tone = new Uint8Array(max * 4);
    this.bp = new THREE.InstancedInterleavedBuffer(this.pos, 9), this.bt = new THREE.InstancedBufferAttribute(this.tone, 4, true);
    this.bp.setUsage(THREE.DynamicDrawUsage), this.bt.setUsage(THREE.DynamicDrawUsage);
    this.g.setAttribute('position', new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1], 3));
    (['a', 'b', 'c'] as const).forEach((k, i) => this.g.setAttribute(k, new THREE.InterleavedBufferAttribute(this.bp, 3, i * 3)));
    this.g.setAttribute('tone', this.bt);
    this.g.instanceCount = 0;
    this.mesh = new THREE.Mesh(this.g, new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: ground ? GROUND : SOLID, side: THREE.DoubleSide, depthWrite: !ground,
      ...(ground
        ? { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }
        : { blending: THREE.NoBlending }),
    }));
    this.mesh.frustumCulled = false, this.mesh.visible = false, this.mesh.renderOrder = order;
  }

  begin(): void { this.n = 0; }
  /** One facet; past the pool's size it is simply not drawn. */
  tri(ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number, col: number, a = 255): void {
    if (this.n >= this.max) return;
    const p = this.pos, t = this.tone, i = this.n * 9, j = this.n++ * 4;
    (p[i] = ax), (p[i + 1] = ay), (p[i + 2] = az), (p[i + 3] = bx), (p[i + 4] = by), (p[i + 5] = bz), (p[i + 6] = cx), (p[i + 7] = cy), (p[i + 8] = cz);
    (t[j] = col >> 16), (t[j + 1] = (col >> 8) & 255), (t[j + 2] = col & 255), (t[j + 3] = a);
  }
  /** Up to the card: only what was written. */
  end(): void {
    this.g.instanceCount = this.n;
    if (!(this.mesh.visible = this.n > 0)) return;
    (this.rp.count = this.n * 9), (this.rt.count = this.n * 4);
    // (three.js empties the lists once sent; the same two notes are handed over each time.)
    if (!this.bp.updateRanges.length) this.bp.updateRanges.push(this.rp), this.bt.updateRanges.push(this.rt);
    this.bp.needsUpdate = this.bt.needsUpdate = true;
  }
}
