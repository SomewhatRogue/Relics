/** In the low view, whatever stands between the camera and your hero is thinned to a fine dot pattern (../lowview.ts), rooted solid at its foot. */
import type * as THREE from 'three';
import { LOW } from '../lowview';
import { SEEU } from './lowcam3d';

/** Into a lit material's shader (toonize, post.ts). Off: the shader is left word for word as it was. */
export function seeFade(sh: THREE.WebGLProgramParametersWithUniforms): void {
  if (!LOW) return;
  Object.assign(sh.uniforms, SEEU);
  sh.fragmentShader = 'uniform vec4 uSeeAt, uSeeUp;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  // (Never the ground itself, a raised field's top between you and the lens: only what stands up.)
  if (uSeeAt.w > 0.5 && abs(dot(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), uSeeUp.xyz)) < 0.93) {
    vec3 p = -vViewPosition; float L = length(uSeeAt.xyz); vec3 dir = uSeeAt.xyz / L; float s = dot(p, dir);
    if (s < L - 0.9 && dot(p, uSeeUp.xyz) + uSeeUp.w > 0.55) {
      // (Round the line to your hero; and anything right up against the lens, a bough overhead, wherever it is.)
      float k = max(1.0 - smoothstep(1.0, 2.3, length(p - dir * s)), 1.0 - smoothstep(5.5, 9.0, length(p)));
      vec2 b = mod(floor(gl_FragCoord.xy), 2.0);
      if (k > (b.x + b.y * 2.0 + 0.5) / 4.0 * 0.95) discard;
    }
  }`);
}
