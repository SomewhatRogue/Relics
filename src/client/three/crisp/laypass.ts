/**
 * The crisp layer's last pass (layer.ts), at two pixels to the world's one. The drawing rules are the mock's
 * (docs/mocks/hd-figures/main.ts bMat): a dark line one pixel outside a figure and where a near part of it crosses a far
 * one, a lone pixel dropped into the line, a stray speck given its neighbours' tone. Then the room's air on it.
 */
import * as THREE from 'three';
import { LOW_FAR, LOW_NEAR, LOWU } from '../lowcam3d';
import { FOG_BANDS } from '../../light';
import { MIST_GLSL } from '../../fenmistdraw';
import { AIR_GLSL } from '../air3d';
import { FAR, NEAR } from '../camera3d';
import { QUAD_VS } from '../post';
import { TAG } from './paint';

const FRAG = /* glsl */ `
uniform sampler2D tWorld, tNear, tCol, tDep; uniform vec2 uRes; uniform float uK, uAny, uGamma, uSmooth, uFogY; uniform vec4 uFog; uniform vec3 uFogC;
${MIST_GLSL}
${AIR_GLSL}
const float SPAN = ${(FAR - NEAR).toFixed(1)};
uniform vec4 uLow; uniform vec3 uHaze;
vec4 C(vec2 p){ return texture2D(tCol, p); }
float LN(float z){ return uLow.x > 0.5 ? ${LOW_FAR.toFixed(1)} / (${LOW_FAR.toFixed(1)} - z * ${(LOW_FAR - LOW_NEAR).toFixed(1)}) : SPAN * z; }
float D(vec2 p){ return LN(texture2D(tDep, p).x); }
float F(vec4 c){ return c.a > 0.93 ? 1.0 : 0.0; }
// (How much of a hero is gone from sight: paint.ts TAG.gone. A goblin's own tag lies just under his, so the two never run together.)
float V(vec4 c){ return c.a > 0.98 ? clamp((1.0 - c.a) / ${TAG.gone.toFixed(3)}, 0.0, 1.0) : 0.0; }
// A goblin (paint.ts TAG.gob), and how far off (0 near, 1 from about 14 tiles past your hero): there its own lines thin and the side toward the light has a pale one.
float G(vec4 c){ return c.a > 0.97 && c.a < 0.98 ? 1.0 : 0.0; }
float away(float d){ return uLow.x > 0.5 ? clamp((d - 19.0) / 7.0, 0.0, 1.0) : 0.0; }
void main(){
  vec2 at = floor(gl_FragCoord.xy), px = floor(at / uK), wuv = (px + 0.5) / uRes;
  vec3 under = texture2D(tWorld, wuv).rgb;
  gl_FragColor = vec4(under, 1.0);
  if (uAny < 0.5) return;
  vec2 t = 1.0 / (uRes * uK), uv = (at + 0.5) * t;
  // (A little grace, so a sole pressed into the floor or a blade of grass is not taken for hidden.)
  float wall = LN(texture2D(tNear, wuv).x) + 0.14;
  vec2 o[4]; o[0] = vec2(-t.x, 0.0); o[1] = vec2(t.x, 0.0); o[2] = vec2(0.0, t.y); o[3] = vec2(0.0, -t.y);
  vec4 c = C(uv); float d = D(uv), me = F(c), n = 0.0, seen = 0.0, over = 0.0, same = 0.0, by = d, gob = G(c), gone = V(c), lee = 0.0, sun = 0.0; vec3 s = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec4 q = C(uv + o[i]); float f = F(q), e = D(uv + o[i]);
    n += f; s += q.rgb * f; if (f > 0.5) by = min(by, e), gob = max(gob, G(q));
    gone = max(gone, V(q));
    if (i == 1 || i == 3) sun += f; else lee += f;
    if (f > 0.5 && e <= wall) seen = 1.0;
    if (f > 0.5 && me > 0.5) { if (d - e > 0.075) over = 1.0; if (distance(q.rgb, c.rgb) < 0.02) same += 1.0; }
  }
  vec3 col;
  if (c.a > 0.7 && c.a < 0.9) { if (d > wall) return; col = c.rgb; }
  else {
    if (me > 0.5 && n < 1.5) { me = 0.0; if (n < 0.5) return; }
    if (me > 0.5) {
      if (d > wall) {
        // Something nearer hides him: a hero still shows through it as a pale ghost, half laid over (xray3d.ts), a
        // foe only while it is behind a tree (paint.ts TAG.treed), its ghost leaning red.
        if (c.a < 0.955) gl_FragColor.rgb = mix(under, mix(max(c.rgb, vec3(0.12)) * 1.25, vec3(0.9, 0.62, 0.58), 0.35), 0.5);
        if (c.a > 0.98) gl_FragColor.rgb = mix(under, mix(max(c.rgb, vec3(0.12)) * 1.25, vec3(0.72, 0.8, 0.92), 0.35), 0.5 - 0.22 * gone);
        return;
      }
      col = over > 0.5 ? c.rgb * mix(vec3(0.36, 0.34, 0.42), vec3(0.62, 0.6, 0.65), gob * away(d)) : same < 0.5 && n > 3.5 ? s / n : c.rgb;
    } else if (n > 0.5 && seen > 0.5) {
      col = s / n * 0.13 + vec3(0.016, 0.012, 0.024);
      // (A hero hidden from the goblins keeps a pale line, or on dark grass you could not find your own.)
      col = mix(col, vec3(0.34, 0.42, 0.54), 0.75 * gone);
      // (Broken: only where what it runs along is lit itself.)
      vec3 lit = s / n; float w = gob * away(by) * (sun > lee ? 1.0 : 0.0);
      if (w > 0.0) col = mix(col, lit * 1.12 + vec3(0.06, 0.058, 0.04), w * step(0.17, dot(lit, vec3(0.3, 0.59, 0.11))));
    }
    else return;
  }
  if (uLow.x > 0.5) col = mix(col, uHaze * 0.82, floor(clamp((by - uLow.z) / (uLow.w - uLow.z), 0.0, 1.0) * 7.0 + 0.5) / 7.0 * 0.86);
  // The air between: fog and mist by the ground he is on, the lamps' haze, the dark at the screen's edges.
  if (uFog.z > 0.0) {
    vec2 fd = px - uFog.xy; fd.y /= uFogY;
    col = mix(col, uFogC, clamp((length(fd) / uFog.w - ${FOG_BANDS.near.toFixed(1)}) / ${(FOG_BANDS.far - FOG_BANDS.near).toFixed(1)}, 0.0, 1.0) * uFog.z);
  }
  col = mix(col, uMC, mistRaw(px) * 0.88);
  if (uHN > 0) col += airHalo(px, uLow.x > 0.5 ? d : ${NEAR.toFixed(1)} + min(d, SPAN), 0.0);
  if (uVig > 0.0) col *= 1.0 - airVig(px, uRes, 0.0);
  // (Half seen: cooled, and the world through him.)
  col = mix(col, vec3(dot(col, vec3(0.3, 0.5, 0.2))) * vec3(0.8, 0.95, 1.2), 0.5 * gone);
  gl_FragColor = vec4(mix(pow(max(col, 0.0), vec3(uGamma)), under, (me > 0.5 ? 0.42 : 0.2) * gone), 1.0);
}`;

export function layMaterial(air: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  const own = { tWorld: { value: null }, tNear: { value: null }, tCol: { value: null }, tDep: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uAny: { value: 0 }, uK: { value: 2 } };
  const m = new THREE.ShaderMaterial({ vertexShader: QUAD_VS, fragmentShader: FRAG, depthTest: false, depthWrite: false });
  // (The same uniforms as the world's post pass, not copies: view3d.ts sets them once a frame for both.)
  for (const k of ['uFog', 'uFogC', 'uFogY', 'uGamma', 'uSmooth', 'uMist', 'uMN', 'uMY', 'uMH', 'uMC', 'uHalo', 'uHaloC', 'uHN', 'uVig']) m.uniforms[k] = air[k];
  Object.assign(m.uniforms, own, LOWU);
  return m;
}
