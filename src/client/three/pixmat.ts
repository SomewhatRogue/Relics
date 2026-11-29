/**
 * Route 1's pixel-art material (`?route1`): a 3D model shaded the way the tile art is drawn (docs/design/tile-redraw.md):
 * three fixed shades a material, light from the upper left, the shadow side cooler, the lit side warmer; no gradients.
 * The room's lights still count: how bright it is where the model stands (torch, moon, dark) is taken from the usual
 * lighting, stepped to a few levels, and a little of its colour tints the shades, so a torch still warms the steel.
 */
import * as THREE from 'three';

const cache = new Map<number, THREE.MeshLambertMaterial>();

const BANDS = /* glsl */ `
{
  vec3 kd = normalize(vec3(-0.55, 0.7, 0.45));
  float nl = dot(normalize(normal), kd);
  vec3 b = diffuseColor.rgb;
  float bl = max(0.02, dot(b, vec3(0.299, 0.587, 0.114)));
  float lit = dot(outgoingLight, vec3(0.299, 0.587, 0.114)) / bl;
  lit = clamp(floor(lit * 3.0 + 0.5) / 3.0, 0.34, 1.67);
  float mx = max(max(outgoingLight.r, outgoingLight.g), outgoingLight.b);
  vec3 tint = mix(vec3(1.0), outgoingLight / max(1e-3, mx), 0.35);
  vec3 dark = b * vec3(0.5, 0.52, 0.7);
  vec3 lite = min(vec3(1.0), b * 1.32 + vec3(0.05, 0.04, 0.0));
  vec3 shade = nl > 0.5 ? lite : (nl > -0.1 ? b : dark);
  outgoingLight = shade * lit * tint;
}
// (Alpha 254 of 255 marks a character pixel for the screen pass's pixel-art rules, post.ts; three.js would force 1.)
gl_FragColor = vec4(outgoingLight, 254.0 / 255.0);`;

/** The same shading with the colour in the vertices (bake3d.ts's fused figures): one material for every colour. */
export const KV = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true });
KV.onBeforeCompile = (sh) => void (sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', BANDS));
KV.customProgramCacheKey = () => 'pixmat-vc';

/** KV whitened: a figure's flash just before a small goblin strikes (actors3d.ts, in place of its floor cone). */
export const KV_FLASH = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true });
KV_FLASH.onBeforeCompile = (sh) => void (sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', BANDS.replace('gl_FragColor = vec4(outgoingLight', 'outgoingLight = mix(outgoingLight, vec3(1.0, 0.93, 0.82), 0.62);\ngl_FragColor = vec4(outgoingLight')));
KV_FLASH.customProgramCacheKey = () => 'pixmat-vc-flash';

/** A pixel-shaded material of this colour (one per colour, shared). */
export function K(hex: number): THREE.MeshLambertMaterial {
  let m = cache.get(hex);
  if (!m) {
    m = new THREE.MeshLambertMaterial({ color: hex, flatShading: true });
    m.onBeforeCompile = (sh) => void (sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', BANDS));
    m.customProgramCacheKey = () => 'pixmat';
    cache.set(hex, m);
  }
  return m;
}
