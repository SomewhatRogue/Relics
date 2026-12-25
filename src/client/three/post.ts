/**
 * The 3D look's shading, shared by every material: light banded into steps with a little ordered
 * dither (the 2D lighting pass's look, light.ts), the 2D pass's falloff for point lights, and the post
 * pass that outlines silhouettes one pixel dark from depth, lets glowing things bleed a little, and lays
 * the fog over in bands (as light.ts does in the flat view).
 * Every material writes alpha as "how ordinary": 1 a lit surface, below 1 glowing (0 glows fully).
 */
import * as THREE from 'three';
import { LOW } from '../lowview';
import { LOW_FAR, LOW_NEAR, LOWU } from './lowcam3d';
import { seeFade } from './seefade';
import { FOG_BANDS } from '../light';
import { MIST_GLSL, MIST_KEEP, MIST_MAX } from '../fenmistdraw';
import { HD, hdPostMaterial } from './hdlook';
import { AIR_GLSL, airUniforms } from './air3d';
import { TILES } from '../tilelook';

/**
 * Smooth light (docs/design/graphics-overhaul.md slice 1b; the only light since Kyle's "should kill bands",
 * 2026-11-17): at 1 every material and the post pass leave light, fog, mist, haze and bloom unstepped and
 * undithered. Always 1; the stepped sums it switches off are still written out in the shaders.
 */
export const SMOOTH_U = { value: 1 };
/**
 * The camera's place in whole render pixels (camera3d.ts sets it each frame). A dither read off the screen's pixels
 * stays put on the screen while the world steps past under it, so a light's banded edge (and a cloud shadow's)
 * crawled over trees and ground as you walked (Kyle, 2026-11-27: "the world jitters, like trees"). With this added
 * the dither keeps to the world, as the world's own pixels do.
 */
export const PXOFF = { value: new THREE.Vector2() };

export const BAYER = `
float bay2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bay4(vec2 a){ return bay2(0.5 * a) * 0.25 + bay2(a); }
`;

/** Added to a point light's `decay`: its light falls off in flat steps on the ground; a figure standing in it is lit by the plain sum (`plainDecay`). */
export const HARD = 8;
export const plainDecay = (decay: number): number => (decay > HARD ? 1.5 : decay);
// Point lights fall off as the 2D pass's do: (1 - d / r) to the power `decay`, nothing past r.
const ATT = 'float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {\n\n\t#if defined ( LEGACY_LIGHTS )';
if (THREE.ShaderChunk.lights_pars_begin.includes(ATT)) THREE.ShaderChunk.lights_pars_begin = THREE.ShaderChunk.lights_pars_begin.replace(ATT, ATT.replace('#if defined ( LEGACY_LIGHTS )', '#if 1'));
// (One marked HARD, a blow's flash in the low view: three flat tones with an edge to each, never a blur on the ground; and as if from straight
// above, so the ground takes each tone flat. Said before the rest of the sum, which is as it was: lights3d.ts. The first direction is the point light's.)
const FALLS = 'float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {', FROM = 'light.direction = normalize( lVector );', H = HARD.toFixed(1);
THREE.ShaderChunk.lights_pars_begin = THREE.ShaderChunk.lights_pars_begin
  .replace(FALLS, `${FALLS}\n\tif ( decayExponent > ${H} ) return floor( pow( saturate( 1.0 - lightDistance / cutoffDistance ), decayExponent - ${H} ) * 3.0 + 0.55 ) / 3.0;`)
  .replace(FROM, `light.direction = pointLight.decay > ${H} ? ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz : normalize( lVector );`);
// Hex colours mean what they say (as the 2D canvas paints them): no colour-space conversion anywhere.
THREE.ColorManagement.enabled = false;
// Wrapped light: a face turned partly away from a light still takes some of it. The flat view lights
// a sprite as brightly as the floor under it; this keeps the 3D faces' shading (depth) but stops the
// upright faces (walls, people) going murky next to a floor lit square on.
const NL = 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );';
if (THREE.ShaderChunk.lights_lambert_pars_fragment.includes(NL)) THREE.ShaderChunk.lights_lambert_pars_fragment = THREE.ShaderChunk.lights_lambert_pars_fragment.replace(NL, 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) * 0.6 + 0.4 );');

const TOON = `
{
  vec3 alb = max(diffuseColor.rgb, vec3(0.004));
  vec3 irr = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) / alb;
  irr = max(irr, vec3(0.19));
  float L = max(max(irr.r, irr.g), irr.b);
  float bz = bay4(gl_FragCoord.xy + uPxOff) - 0.5;
  float q = mix(floor(sqrt(L) * 5.0 + bz * 0.6 + 0.5), sqrt(L) * 5.0, uSmooth) / 5.0;
  q = clamp(q * q, 0.0, 2.6);
  irr *= q / max(L, 0.0001);
  reflectedLight.directDiffuse = irr * alb;
  reflectedLight.indirectDiffuse = vec3(0.0);
}
`;

/** Band a Lambert material's light into steps. */
export function toonize<T extends THREE.Material>(m: T): T {
  // (The new look's test, hdlook.ts: smooth light, not stepped. The dither helper still goes in: the cards use it.)
  if (HD) {
    m.onBeforeCompile = (sh) => void (sh.fragmentShader = sh.fragmentShader.replace('void main() {', BAYER + '\nvoid main() {'));
    return m;
  }
  m.onBeforeCompile = (sh) => {
    (sh.uniforms.uSmooth = SMOOTH_U), (sh.uniforms.uPxOff = PXOFF);
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform float uSmooth;\nuniform vec2 uPxOff;\n' + BAYER + '\nvoid main() {').replace('vec3 outgoingLight =', TOON + '\nvec3 outgoingLight =');
  };
  const lit = m.onBeforeCompile;
  if (LOW) m.onBeforeCompile = (sh, r) => (lit.call(m, sh, r), seeFade(sh));
  return m;
}

export const QUAD_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

/** How much further off what is behind must be for a dark line, how dark (a share of its own colour), and the bend that makes a crease. The valley's leaves and blades overlap everywhere, so its lines are fewer and softer. */
export const EDGE: [number, number, number] = [0.32, TILES.on ? 0.16 : 0.42, 0.04], VALE_EDGE: [number, number, number] = [0.85, 0.38, 9];

/** Outlines from depth, creases, and a little bloom from the glowing; drawn straight to the low-res canvas. */
export function postMaterial(near: number, far: number): THREE.ShaderMaterial {
  if (HD) return hdPostMaterial();
  return new THREE.ShaderMaterial({
    uniforms: {
      tCol: { value: null }, tDep: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uGamma: { value: 1 }, uFog: { value: new THREE.Vector4(0, 0, 0, 16) }, uFogC: { value: new THREE.Vector3() }, uFogY: { value: 1 },
      // Fenmere's mist (../fenmistdraw.ts).
      uMist: { value: Array.from({ length: MIST_MAX }, () => new THREE.Vector4()) }, uMN: { value: 0 }, uMY: { value: 1 }, uMH: { value: new THREE.Vector4(-1e5, -1e5, 0, 1) }, uMC: { value: new THREE.Vector3() },
      // The vignette and the lamps' haze (air3d.ts).
      ...airUniforms(),
      ...LOWU,
      uEdge: { value: new THREE.Vector3(...EDGE) },
      uSmooth: SMOOTH_U,
    },
    vertexShader: QUAD_VS,
    fragmentShader: BAYER + `
uniform sampler2D tCol; uniform sampler2D tDep; uniform vec2 uRes; uniform float uGamma;
uniform vec4 uFog; uniform vec3 uFogC; uniform float uFogY; uniform float uSmooth;
${MIST_GLSL}
${AIR_GLSL}
uniform vec4 uLow; uniform vec3 uHaze, uEdge;
// (The low view, ../lowview.ts: a lens, so depth is unbent, an edge must beat how fast the ground runs away there, and the far land goes into haze.)
float D(vec2 p){ float z = texture2D(tDep, p).x; return uLow.x > 0.5 ? ${LOW_FAR.toFixed(1)} / (${LOW_FAR.toFixed(1)} - z * ${(LOW_FAR - LOW_NEAR).toFixed(1)}) : ${near.toFixed(1)} + z * ${(far - near).toFixed(1)}; }
vec3 glowAt(vec2 p){ vec4 s = texture2D(tCol, p); return s.rgb * (1.0 - s.a); }
// A route 1 character's pixel (pixmat.ts writes alpha 254 of 255): the pixel-art rules below are for these only.
float CH(vec2 p){ float a = texture2D(tCol, p).a; return (a > 0.993 && a < 0.998) ? 1.0 : 0.0; }
void main(){
  vec2 px = floor(gl_FragCoord.xy); vec2 t = 1.0 / uRes; vec2 uv = (px + 0.5) * t;
  vec4 c = texture2D(tCol, uv);
  vec3 col = c.rgb;
  if (c.a > 0.995) {
    float d = D(uv);
    float dl = D(uv - vec2(t.x, 0.0)), dr = D(uv + vec2(t.x, 0.0));
    float dd = D(uv - vec2(0.0, t.y)), du = D(uv + vec2(0.0, t.y));
    float behind = max(max(dl, dr), max(du, dd)) - d;
    float lap = dl + dr + du + dd - 4.0 * d;
    // An edge in front of something further off: a darker shade of its own colour, not black. (The tile look,
    // ../tilelook.ts: nearly black, the clean dark line of tile art.)
    float run = uLow.x * uLow.y * d * d;
    if (behind > uEdge.x + run * 2.2) { vec3 o = col * uEdge.y; col = max(mix(vec3(dot(o, vec3(0.3, 0.55, 0.15))), o, ${TILES.on ? '0.6' : '1.4'}), 0.0) + vec3(0.006, 0.005, 0.012); }
    else if (lap > uEdge.z + run) col *= 1.4;
    else if (lap < -uEdge.z - run) col *= 0.72;
  }
  // Route 1's characters drawn by pixel-art rules (pixmat.ts tags them): a stray pixel of one dropped and a pinhole in
  // one filled; a clean outline one pixel outside the silhouette, a dark shade of the colour beside it (not black);
  // a one-pixel highlight where the silhouette faces the light (upper left); inside, the depth lines as ever.
  {
    vec2 L = uv - vec2(t.x, 0.0), R = uv + vec2(t.x, 0.0), Dn = uv - vec2(0.0, t.y), Up = uv + vec2(0.0, t.y);
    float me = CH(uv), cl = CH(L), cr = CH(R), cd = CH(Dn), cu = CH(Up), nb = cl + cr + cd + cu;
    vec3 sc = texture2D(tCol, L).rgb * cl + texture2D(tCol, R).rgb * cr + texture2D(tCol, Dn).rgb * cd + texture2D(tCol, Up).rgb * cu;
    vec3 sw = texture2D(tCol, L).rgb * (1.0 - cl) + texture2D(tCol, R).rgb * (1.0 - cr) + texture2D(tCol, Dn).rgb * (1.0 - cd) + texture2D(tCol, Up).rgb * (1.0 - cu);
    vec3 own = c.rgb;
    if (me > 0.5 && nb < 1.5) { col = sw / max(1.0, 4.0 - nb); me = 0.0; nb = 0.0; }
    else if (me < 0.5 && nb > 2.5 && c.a > 0.995) { own = col = sc / nb; me = 1.0; }
    if (me > 0.5 && nb < 3.5) col = (cu < 0.5 || cl < 0.5) ? own * 1.3 + vec3(0.035, 0.03, 0.0) : own;
    else if (me < 0.5 && nb > 0.5 && c.a > 0.995) col = (sc / nb) * 0.2 + vec3(0.008, 0.006, 0.016);
  }
  if (uLow.x > 0.5) {
    float hd = D(uv), hk = clamp((hd - uLow.z) / (uLow.w - uLow.z), 0.0, 1.0);
    if (hd < ${(LOW_FAR - 40).toFixed(1)}) col = mix(col, uHaze * 0.82, floor(hk * 7.0 + 0.5) / 7.0 * 0.86);
  }
  // Fog (client/skyfx.ts): ordinary surfaces go into its colour in stepped, dithered bands, thicker
  // further across the ground from your hero (screen rows squashed by the tilt); glowing things show through.
  if (uFog.z > 0.0) {
    vec2 fd = px - uFog.xy; fd.y /= uFogY;
    float ft = clamp((length(fd) / uFog.w - ${FOG_BANDS.near.toFixed(1)}) / ${(FOG_BANDS.far - FOG_BANDS.near).toFixed(1)}, 0.0, 1.0);
    float fs = floor(ft * ${FOG_BANDS.steps.toFixed(1)} + (bay4(px) - 0.5) * 0.9 + 0.5) / ${FOG_BANDS.steps.toFixed(1)};
    col = mix(col, uFogC, clamp(mix(fs, ft, uSmooth), 0.0, 1.0) * uFog.z * c.a);
  }
  // Fenmere's mist: over ordinary surfaces only, and nowhere near anything glowing (a telegraph's whole footprint stays clear).
  float mk = c.a > 0.995 ? mistK(px, bay4(px) - 0.5) : 0.0;
  if (c.a > 0.995) mk = mix(mk, mistRaw(px) * 0.88, uSmooth);
  if (mk > 0.0) {
    float near = 1.0;
    for (int j = -${MIST_KEEP}; j <= ${MIST_KEEP}; j++) for (int i = -${MIST_KEEP}; i <= ${MIST_KEEP}; i++) near = min(near, texture2D(tCol, uv + vec2(float(i), float(j)) * t).a);
    if (near > 0.99) col = mix(col, uMC, mk);
  }
  // Warm haze round lit lamps and windows, then the edges of the screen darkened (air3d.ts); glowing things keep
  // most of their light at the edges, so a lamp out there still shows.
  float bz = bay4(px) - 0.5;
  if (uHN > 0) col += airHalo(px, D(uv), bz);
  if (uVig > 0.0) col *= 1.0 - airVig(px, uRes, bz) * (0.35 + 0.65 * c.a);
  vec3 g = vec3(0.0);
  g += (glowAt(uv + vec2(t.x, 0.0)) + glowAt(uv - vec2(t.x, 0.0)) + glowAt(uv + vec2(0.0, t.y)) + glowAt(uv - vec2(0.0, t.y))) * 0.2;
  g += (glowAt(uv + t) + glowAt(uv - t) + glowAt(uv + vec2(t.x, -t.y)) + glowAt(uv + vec2(-t.x, t.y))) * 0.1;
  g = mix(floor(g * 5.0 + bay4(px)) / 5.0, g, uSmooth);
  gl_FragColor = vec4(pow(max(col + g * (1.0 - c.a * 0.3), 0.0), vec3(uGamma)), 1.0);
}`,
    depthTest: false,
    depthWrite: false,
  });
}

/** A low-res target with nearest sampling (and a depth texture for the outlines). */
export function makeRT(w: number, h: number, depth: boolean): THREE.WebGLRenderTarget {
  const rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, format: THREE.RGBAFormat, generateMipmaps: false, depthBuffer: depth });
  if (depth) (rt.depthTexture = new THREE.DepthTexture(w, h)), (rt.depthTexture.type = THREE.UnsignedIntType);
  return rt;
}
