/**
 * Paint for the crisp figures: a material is five hand-picked flat tones, deep to glint, not a colour times a light.
 * Which tone a face takes is its turn against the key light; how lit the whole figure is comes in once (`uLit`, light.ts),
 * so a torch to one side never stripes it. One table of ramps here; a dye or a look is another list in the same order.
 */
import * as THREE from 'three';

export interface Ramp { t: [number, number, number, number, number]; metal?: boolean; /** The cool edge on the shadow side. */ rim?: number; /** Its own light: eyes, the visor's slit. */ glow?: boolean }

export const STEEL: Ramp = { t: [0x0e0e15, 0x1d1e28, 0x30333f, 0x545969, 0xa4adbf], metal: true, rim: 0x4a5570 };
export const TRIM: Ramp = { t: [0x24262f, 0x3f4350, 0x676d7e, 0x99a1b3, 0xdfe6f0], metal: true, rim: 0x707c96 };
export const GOLD: Ramp = { t: [0x2f1c0e, 0x65401a, 0xa06f26, 0xd2a043, 0xf6dc8c], metal: true, rim: 0xa87a3a };
export const CRIMSON: Ramp = { t: [0x25080f, 0x4a0d16, 0x7c151d, 0xa82626, 0xc94a36], rim: 0x7a2030 };
export const CLOAK: Ramp = { t: [0x1c070d, 0x380b13, 0x5c1119, 0x831b20, 0xa02a28], rim: 0x5e1c2a };
export const CLOTH: Ramp = { t: [0x0b0a0f, 0x17151c, 0x26232c, 0x3a3640, 0x4c4752], rim: 0x333645 };
export const LEATHER: Ramp = { t: [0x170e0a, 0x2c1b12, 0x49301e, 0x6c4a2c, 0x8c6740], rim: 0x4a3a34 };
export const WOOD: Ramp = { t: [0x1d130c, 0x3a2717, 0x5f4326, 0x8a663c, 0xb08a56], rim: 0x54483e };
export const BLADE: Ramp = { t: [0x4a5162, 0x6d7688, 0xa0aaba, 0xd3dae4, 0xffffff], metal: true, rim: 0x93a4c0 };
// The goblins': a sick grey-olive, the green only a cast (Kyle, 2026-11-29: "almost too green"), under dark hide and rust.
export const SKIN: Ramp = { t: [0x141812, 0x272d22, 0x464e37, 0x66724d, 0x8a956a], rim: 0x46554b };
export const SKIND: Ramp = { t: [0x10130e, 0x1e231b, 0x333a2a, 0x4c5639, 0x66724d], rim: 0x39453b };
export const BONE: Ramp = { t: [0x2e271b, 0x5c5038, 0x968559, 0xcabb87, 0xf0e8c4], rim: 0x7d745c };
/** Scraped bone and a filed edge: pale from any side, even away from the light, where a weapon has to be seen from behind. */
export const PALE: Ramp = { t: [0x7d7050, 0x9a8b63, 0xbcab7a, 0xdccf9a, 0xf6eecc], rim: 0xa09a84 };
/** Old barn boards, gone grey. */
export const PLANK: Ramp = { t: [0x14110e, 0x28211b, 0x43382c, 0x5e5040, 0x7c6d58], rim: 0x3c362e };
/** A block of dressed stone; sacking. */
export const STONE: Ramp = { t: [0x2b2a28, 0x4d4b47, 0x7b786f, 0xa9a598, 0xd2cdbc], rim: 0x6c707a };
export const SACK: Ramp = { t: [0x1c1711, 0x393023, 0x5e503a, 0x82714f, 0xa08d66], rim: 0x565450 };
/** Cord and plaited straw; lime daubed on wood. */
export const CORD: Ramp = { t: [0x2a2316, 0x4e4228, 0x80704a, 0xad9b6a, 0xd2c294], rim: 0x6c664e };
export const LIME: Ramp = { t: [0x5c594e, 0x858172, 0xaca793, 0xcfcab4, 0xece8d6], rim: 0x8c8c84 };
export const HIDE: Ramp = { t: [0x120c08, 0x23170e, 0x3b2818, 0x563c22, 0x6e5130], rim: 0x3a3430 };
export const RAG: Ramp = { t: [0x170d0a, 0x2c1a12, 0x47291a, 0x633c24, 0x7a4c2e], rim: 0x453630 };
export const RUST: Ramp = { t: [0x1c1310, 0x3a2a24, 0x64544c, 0x98897c, 0xdcd0c0], metal: true, rim: 0x6c6e78 };
export const IRON: Ramp = { t: [0x121216, 0x25262c, 0x41434b, 0x666a74, 0x9da2ac], metal: true, rim: 0x4c5464 };
export const HAIR: Ramp = { t: [0x08070a, 0x100e13, 0x1d1920, 0x322b33, 0x4a414a], rim: 0x2c3040 };
/** Goblin skin under lamp oil, black with a wet shine; and burnt (its skin, its darker skin). */
export const OILED: [Ramp, Ramp] = [{ t: [0x08080a, 0x14161a, 0x2a2e33, 0x515a60, 0xb4bcc0], metal: true, rim: 0x4a525c }, { t: [0x060607, 0x101115, 0x212429, 0x3d444a, 0x8a9296], metal: true, rim: 0x434a54 }];
/** Lamp oil itself, wet. */
export const BLACKOIL: Ramp = { t: [0x070607, 0x100e10, 0x1b181a, 0x2e2a2c, 0x9aa0a2], metal: true, rim: 0x3a3e46 };
export const CHARRED: [Ramp, Ramp] = [{ t: [0x0a0807, 0x18120f, 0x2f2720, 0x544a40, 0x746a5c], rim: 0x4e3020 }, { t: [0x080606, 0x120e0b, 0x231c17, 0x3e352d, 0x574e44], rim: 0x3e281a }];
/** What is inside them: blood and raw flesh, dark and wet, lit like anything else (a cut on a living one stays CUT, seen in any light). */
export const GORE: Ramp = { t: [0x24070a, 0x430b0d, 0x6b1212, 0x8f1f18, 0xc24a38], metal: true, rim: 0x4a141a };
export const MEAT: Ramp = { t: [0x32090c, 0x5a1113, 0x86231d, 0xa8392c, 0xc9604a], rim: 0x5e1c20 };
const flat = (h: number): Ramp => ({ t: [h, h, h, h, h], glow: true });
export const BLACK = flat(0x050407), EMBER = flat(0xff9a3c), FLAME = flat(0xe0601c);
/** What burns in a hexer's skull. */
export const HEXED = flat(0x9ad83e);
/** A goblin's gape and eye pits, its eyes and the heat in the middle of them, and a fresh cut. */
export const MAW = flat(0x14060a), PIT = flat(0x080506), EYE = flat(0xff4422), HOT = flat(0xffc070), CUT = flat(0xb01c14);

/** What a pixel is, in the crisp target's alpha (layer.ts reads it): a hero (a ghost where hidden), anyone else, a foe behind a tree (a ghost, redder), a blade's trail; and a goblin, whose line is drawn another way far off (laypass.ts). A hero hidden from the goblins is as much as `gone` under his own (../../hidden.ts): half seen. (Eight bits: keep them two apart, and `gone`'s run clear of the goblin's.) */
export const TAG = { gone: 0.015, hero: 1, gob: 0.975, foe: 0.965, treed: 0.945, smear: 0.8 };
/** `uFl`: what has hold of the body. */
export const FLASH = { none: 0, hit: 1, ice: 2, burned: 3, /** Not him at all: an image of him (crispimage.ts). */ image: 4 };

/** What a figure's materials share: set these and body and cloth both follow. */
export interface Wear {
  tPaint: { value: THREE.DataTexture }; uLit: { value: THREE.Color }; uKey: { value: THREE.Vector3 }; uSun: { value: THREE.Vector3 };
  /** How much of the light is the sun or moon's (its shadow counts only then). */
  uSunK: { value: number }; uFl: { value: number };
  /** One bone flashed white alone (a shield's catch), or -1. */
  uFlBone: { value: number }; uTag: { value: number };
  /** An image: how much of it is gone (0 to 1), in lumps. */
  uGone: { value: number };
  /** Far off (0 to 1): more of it takes its lighter tones, so what is small on the screen is not one dark mark. */
  uFar: { value: number };
}

const palettes = new Map<readonly Ramp[], THREE.DataTexture>();
/** A palette as a small picture: a row a ramp, its five tones and its rim; the first pixel's alpha says metal or glow. */
function palette(paints: readonly Ramp[]): THREE.DataTexture {
  let t = palettes.get(paints);
  if (t) return t;
  const d = new Uint8Array(6 * paints.length * 4);
  paints.forEach((r, j) => [...r.t, r.rim ?? r.t[3]].forEach((h, i) => d.set([h >> 16, (h >> 8) & 255, h & 255, i ? 255 : r.glow ? 255 : r.metal ? 128 : 0], (j * 6 + i) * 4)));
  t = new THREE.DataTexture(d, 6, paints.length);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  palettes.set(paints, t);
  return t;
}
export const KEY = new THREE.Vector3(-0.5, 0.62, 0.6).normalize();
export function wear(paints: readonly Ramp[], tag = TAG.hero): Wear {
  return { tPaint: { value: palette(paints) }, uLit: { value: new THREE.Color(1, 1, 1) }, uKey: { value: KEY.clone() }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunK: { value: 0 }, uFl: { value: 0 }, uFlBone: { value: -1 }, uTag: { value: tag }, uGone: { value: 0 }, uFar: { value: 0 } };
}

// (The sun's shadow is asked for this far toward the sun: a wall or a tree shades him, his own shield never speckles him.)
const VERT = /* glsl */ `
#include <common>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
attribute float paint; uniform vec3 uSun;
flat varying float vPaint; flat varying float vBone; varying vec3 vN;
void main(){
  vec3 objectNormal = normal, transformed = position;
  vPaint = paint; vBone = -2.0;
  #ifdef USE_SKINNING
  vBone = skinIndex.x;
  #endif
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  vec3 transformedNormal = normalMatrix * objectNormal;
  vN = transformedNormal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  vec4 worldPosition = modelMatrix * vec4(transformed, 1.0);
  worldPosition.xyz += uSun * 0.9;
  #include <shadowmap_vertex>
}`;
const FRAG = /* glsl */ `
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform sampler2D tPaint; uniform vec3 uLit, uKey; uniform float uSunK, uFl, uFlBone, uTag, uGone, uFar;
flat varying float vPaint; flat varying float vBone; varying vec3 vN;
vec4 tone(int i){ return texelFetch(tPaint, ivec2(i, int(vPaint + 0.5)), 0); }
void main(){
  vec3 N = normalize(vN);
  #ifdef DOUBLE_SIDED
  if (!gl_FrontFacing) N = -N;
  #endif
  float kind = tone(0).a, v = dot(N, uKey) * 0.5 + 0.5;
  bool shade = uSunK > 0.2 && getShadowMask() < 0.5, metal = kind > 0.3;
  if (shade) v = min(v, 0.5);
  v -= max(0.0, -N.y) * 0.16; // (faces turned down fall away faster: the weight sits low on the figure)
  v += uFar * 0.13;
  vec3 c = v > 0.80 ? tone(3).rgb : v > 0.575 ? tone(2).rgb : v > 0.36 ? tone(1).rgb : tone(0).rgb;
  if (!shade && (metal ? reflect(-uKey, N).z > 0.90 : v > 0.955)) c = tone(4).rgb;
  if (N.x > 0.5 && N.z < 0.62 && N.y > -0.35 && v <= 0.575) c = tone(5).rgb; // (a cool edge from behind)
  c *= uLit;
  if (kind > 0.9) c = tone(0).rgb;
  float fl = abs(vBone - uFlBone) < 0.5 ? 1.0 : uFl;
  if (fl > 3.5) {
    c = (v > 0.70 ? vec3(0.80, 0.77, 0.88) : v > 0.45 ? vec3(0.60, 0.57, 0.71) : vec3(0.42, 0.39, 0.54)) * max(uLit, vec3(0.6));
    vec2 q = floor(gl_FragCoord.xy / 8.0);
    // (Let through with nothing written in its place, not discarded: every other figure shares this program.)
    gl_FragColor = vec4(c, fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453) < uGone ? 0.0 : uTag);
    return;
  }
  if (fl > 2.5) c = c * 0.28 + vec3(0.012, 0.01, 0.012);
  else if (fl > 1.5) c = (v > 0.80 ? vec3(0.86, 0.96, 1.0) : v > 0.575 ? vec3(0.58, 0.78, 0.92) : v > 0.36 ? vec3(0.36, 0.55, 0.76) : vec3(0.2, 0.34, 0.55)) * max(uLit, vec3(0.6));
  else if (fl > 0.5 && kind < 0.9) c = v > 0.575 ? vec3(1.0) : v > 0.36 ? vec3(0.95, 0.92, 0.82) : vec3(0.62, 0.64, 0.74);
  gl_FragColor = vec4(c, uTag);
}`;

/** The figure's material: one for its body, one (`two`, seen from both sides) for its cloth. */
export function crispMaterial(w: Wear, two = false): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.clone(THREE.UniformsLib.lights), vertexShader: VERT, fragmentShader: FRAG, lights: true, side: two ? THREE.DoubleSide : THREE.FrontSide });
  Object.assign(m.uniforms, w);
  return m;
}
