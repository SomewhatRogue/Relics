/**
 * Route 1's pixel-art material (`?route1`): a 3D model shaded the way the tile art is drawn (docs/design/tile-redraw.md):
 * three fixed shades a material, light from the upper left, the shadow side cooler, the lit side warmer; no gradients.
 * The room's lights still count: how bright it is where the model stands (torch, moon, dark) is taken from the usual
 * lighting, stepped to a few levels, and a little of its colour tints the shades, so a torch still warms the steel.
 */
import * as THREE from 'three';

const cache = new Map<number, THREE.MeshLambertMaterial>();

/** The shading into a Lambert fragment shader: the light once a figure, then the bands. */
const pix = (fs: string, bands: string) => fs.replace('#include <normal_fragment_maps>', LIGHT_ONCE).replace('#include <opaque_fragment>', bands);

/**
 * The room's light, taken once for the whole figure, not face by face (Kyle, 2026-11-30: "weird colors and shadows on
 * characters who are just standing around in town ... it makes them look busy"): stepped per face, a torch to one side
 * lit some faces a step over their neighbours and striped the coats. So the lights see a normal straight up; the face's
 * own normal (bandN) still picks the three fixed shades.
 */
const LIGHT_ONCE = /* glsl */ `#include <normal_fragment_maps>
vec3 bandN = normal;
normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);`;

const BANDS = /* glsl */ `
{
  vec3 kd = normalize(vec3(-0.55, 0.7, 0.45));
  float nl = dot(normalize(bandN), kd);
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
KV.onBeforeCompile = (sh) => void (sh.fragmentShader = pix(sh.fragmentShader, BANDS));
KV.customProgramCacheKey = () => 'pixmat-vc';

/** KV whitened: a figure's flash just before a small goblin strikes (actors3d.ts, in place of its floor cone). */
export const KV_FLASH = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true });
KV_FLASH.onBeforeCompile = (sh) => void (sh.fragmentShader = pix(sh.fragmentShader, BANDS.replace('gl_FragColor = vec4(outgoingLight', 'outgoingLight = mix(outgoingLight, vec3(1.0, 0.93, 0.82), 0.62);\ngl_FragColor = vec4(outgoingLight')));
KV_FLASH.customProgramCacheKey = () => 'pixmat-vc-flash';

/** A pixel-shaded material of this colour (one per colour, shared). */
export function K(hex: number): THREE.MeshLambertMaterial {
  let m = cache.get(hex);
  if (!m) {
    m = new THREE.MeshLambertMaterial({ color: hex, flatShading: true });
    m.onBeforeCompile = (sh) => void (sh.fragmentShader = pix(sh.fragmentShader, BANDS));
    m.customProgramCacheKey = () => 'pixmat';
    cache.set(hex, m);
  }
  return m;
}

/**
 * KV struck: a hit's white on the body's own shape (rig.ts flash). The three bands kept, as white, bone and a cool
 * grey, so the form still reads; still a character's pixel, so the outline stays and nothing blooms. (It was an unlit
 * glowing white: the outline went, the glow bled out a pixel all round, and the figure was a soft white blob.)
 */
export const KV_HIT = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true });
KV_HIT.onBeforeCompile = (sh) => void (sh.fragmentShader = pix(sh.fragmentShader, BANDS.replace('outgoingLight = shade * lit * tint;', 'outgoingLight = nl > 0.5 ? vec3(1.0) : (nl > -0.1 ? vec3(0.95, 0.92, 0.82) : vec3(0.6, 0.62, 0.74));')));
KV_HIT.customProgramCacheKey = () => 'pixmat-vc-hit';

/**
 * Any other lit part struck (a boss's or a champion's own pieces, built from K, M or the like): KV_HIT's white bands
 * on that part's own shape, still a character's pixel so the outline stays. (A flat unlit white made the big ones a blob.)
 */
export const K_HIT = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
K_HIT.onBeforeCompile = KV_HIT.onBeforeCompile;
K_HIT.customProgramCacheKey = () => 'pixmat-hit';

/**
 * A boss or a champion struck: its own shades pushed most of the way to white, not replaced by it, so a big body keeps
 * its parts, its straps and its face through the frame (all-white, the Haulier read as one pale blob: Kyle, 2026-12-08).
 */
const BIG = BANDS.replace('outgoingLight = shade * lit * tint;', 'outgoingLight = mix(shade * lit * tint, vec3(1.0, 0.97, 0.9), 0.62);');
export const KV_BIG = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true });
KV_BIG.onBeforeCompile = (sh) => void (sh.fragmentShader = pix(sh.fragmentShader, BIG));
KV_BIG.customProgramCacheKey = () => 'pixmat-vc-big';
const bigs = new Map<number, THREE.MeshLambertMaterial>();
/** A lit part of this colour struck on a boss (one per colour, shared). */
export function K_BIG(hex: number): THREE.MeshLambertMaterial {
  let m = bigs.get(hex);
  if (!m) {
    m = new THREE.MeshLambertMaterial({ color: hex, flatShading: true });
    m.onBeforeCompile = (sh) => void (sh.fragmentShader = pix(sh.fragmentShader, BIG));
    m.customProgramCacheKey = () => 'pixmat-big';
    bigs.set(hex, m);
  }
  return m;
}
