/**
 * In the low view, whatever stands between the camera and your hero is thinned to a fine dot pattern (../lowview.ts), rooted solid
 * at its foot. In the valley what is one thing goes as one thing: a crown the lens is inside, a gatepost, the ribs of a burnt roof.
 */
import type * as THREE from 'three';
import { LOW } from '../lowview';
import { SEEU } from './lowcam3d';

/** A material's define for what stands in the valley (three/vale/valeground.ts): none of it is the ground, and it may be marked to go whole (geo.ts `whole`). */
export const STANDS = { VALE_STANDS: 1 };

/** Into a lit material's shader (toonize, post.ts). Off: the shader is left word for word as it was. */
export function seeFade(sh: THREE.WebGLProgramParametersWithUniforms): void {
  if (!LOW) return;
  Object.assign(sh.uniforms, SEEU);
  // (How far a whole thing's middle is from the line on the map between the lens and a little short of your hero, against how wide it is.
  // It goes within a step or so: a wider band left you standing under a crown half gone.)
  sh.vertexShader = sh.vertexShader.replace('void main() {', `#ifdef VALE_STANDS
attribute vec3 whole; uniform vec4 uSeeLine; varying vec2 vGone;
#endif
void main() {
#ifdef VALE_STANDS
  vGone = vec2(0.0);
  if (whole.z != 0.0) {
    vec2 c = whole.xy, d = uSeeLine.zw - uSeeLine.xy; float r = abs(whole.z);
#ifdef USE_INSTANCING
    c = (instanceMatrix * vec4(c.x, 0.0, c.y, 1.0)).xz, r *= length(instanceMatrix[0].xyz);
#endif
    float k = clamp(dot(c - uSeeLine.xy, d) / max(dot(d, d), 0.01), 0.0, 0.8);
    vGone = vec2(1.0 - smoothstep(r * 0.97, r + 0.35, length(c - uSeeLine.xy - d * k)), 0.0);
    // (A thing marked only-whole is never thinned piece by piece: right up against the lens it goes whole too.)
    if (whole.z < 0.0) vGone = vec2(max(vGone.x, 1.0 - smoothstep(r + 4.5, r + 6.5, length(c - uSeeLine.xy))), 1.0);
  }
#endif`);
  sh.fragmentShader = 'uniform vec4 uSeeAt, uSeeUp;\n#ifdef VALE_STANDS\nvarying vec2 vGone;\n#endif\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  if (uSeeAt.w > 0.5) {
    float k = 0.0; bool may = true;
#ifdef VALE_STANDS
    k = vGone.x, may = vGone.y < 0.5;
#else
    // (Never the ground itself, a raised field's top between you and the lens: only what stands up.)
    may = abs(dot(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), uSeeUp.xyz)) < 0.93;
#endif
    vec3 p = -vViewPosition; float L = length(uSeeAt.xyz); vec3 dir = uSeeAt.xyz / L; float s = dot(p, dir);
    // (Round the line to your hero; and anything right up against the lens, a bough overhead, wherever it is.)
    if (may && s < L - 0.9 && dot(p, uSeeUp.xyz) + uSeeUp.w > 0.55) k = max(k, max(1.0 - smoothstep(1.0, 2.3, length(p - dir * s)), 1.0 - smoothstep(5.5, 9.0, length(p))));
    vec2 b = mod(floor(gl_FragCoord.xy), 2.0);
    if (k > (b.x + b.y * 2.0 + 0.5) / 4.0 * 0.95) discard;
  }`);
}
