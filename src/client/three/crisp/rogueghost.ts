/**
 * The crisp Rogue as an afterimage (dashfx3d.ts strings them along his dash): the body as it stands now, drawn in its own paints sunk
 * most of the way to smoke, see-through. The material fits both his skinned body and his cloth.
 */
import * as THREE from 'three';
import { CRISP_LAYER } from './crispon';
import type { Wear } from './paint';

/** What dashfx3d.ts draws in place of today's figure, with its own see-through and on its own layer; `a` how solid. */
export interface Ghost { root: THREE.Object3D; mat: THREE.ShaderMaterial; layer: number }
export function ghostOf(b: { root: THREE.Object3D; wear: Wear }): Ghost {
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, depthWrite: false, transparent: true,
    uniforms: { a: { value: 0.5 }, tPaint: b.wear.tPaint, uLit: b.wear.uLit },
    vertexShader: `
#include <common>
#include <skinning_pars_vertex>
attribute float paint; flat varying float vPaint; varying vec3 vN;
void main(){
  vec3 objectNormal = normal, transformed = position; vPaint = paint;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  vN = normalMatrix * objectNormal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
}`,
    fragmentShader: `
uniform sampler2D tPaint; uniform vec3 uLit; uniform float a; flat varying float vPaint; varying vec3 vN;
void main(){
  int t = dot(normalize(vN), vec3(-0.5, 0.62, 0.6)) > 0.1 ? 3 : 1;
  vec3 c = texelFetch(tPaint, ivec2(t, int(vPaint + 0.5)), 0).rgb;
  gl_FragColor = vec4(mix(c, t > 1 ? vec3(0.30, 0.30, 0.38) : vec3(0.13, 0.13, 0.18), 0.6) * max(uLit, vec3(0.5)), a);
}`,
    blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
  return { root: b.root, mat, layer: CRISP_LAYER };
}
