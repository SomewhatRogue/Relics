/**
 * The valley's ground. Not one painted picture (that is what limits the old maps' size): a small map of what lies where,
 * four tiles to a number, and four little tiling pictures drawn by code, picked between in the shader with ragged edges.
 * So a mile of it costs what a yard does, and a pixel of ground is as big as a pixel of anything else.
 */
import * as THREE from 'three';
import type { GameMap } from '../../../shared/arena';
import { Rng } from '../../../shared/rng';
import { offRoad, type Field, type Vale } from '../../../shared/vale/things';
import { toonize } from '../post';
import { hillAt } from './hills';

const PER = 4, TILE = 256, PX = 32;
const css = (h: number) => '#' + h.toString(16).padStart(6, '0');

/** How far inside a field a spot is (tiles; less than 0 outside). */
export const inField = (f: Field, x: number, y: number): number => Math.min(x - f.x, f.x + f.w - x, y - f.y, f.y + f.h - y);
export const roadAt = (v: Vale, x: number, y: number): number => Math.max(...v.roads.map((q) => q.half - offRoad(q.pts, x, y)));

/** A tiling picture: a base tone, then strokes and specks laid over it, wrapping at the edges. */
function tile(seed: number, base: number, draw: (put: (x: number, y: number, w: number, h: number, col: number) => void, r: Rng) => void): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: TILE, height: TILE }), g = c.getContext('2d')!;
  g.fillStyle = css(base), g.fillRect(0, 0, TILE, TILE);
  draw((x, y, w, h, col) => {
    g.fillStyle = css(col);
    for (const ox of [0, -TILE]) for (const oy of [0, -TILE]) g.fillRect(Math.floor(x) + ox, Math.floor(y) + oy, w, h);
  }, new Rng(seed));
  const t = new THREE.CanvasTexture(c);
  (t.wrapS = t.wrapT = THREE.RepeatWrapping), (t.magFilter = THREE.NearestFilter), (t.minFilter = THREE.LinearMipmapLinearFilter), (t.anisotropy = 8);
  return t;
}
const grassTile = () => tile(1, 0x2c3a20, (put, r) => {
  for (let i = 0; i < 260; i++) put(r.int(TILE), r.int(TILE), 6 + r.int(18), 3 + r.int(8), r.pick([0x283620, 0x31401f, 0x2a3820]));
  for (let i = 0; i < 2600; i++) { const x = r.int(TILE), y = r.int(TILE), h = 2 + r.int(4); put(x, y, 1, h, r.pick([0x1f2b18, 0x25331c, 0x394a24, 0x44562a, 0x394a24])); if (r.next() < 0.3) put(x + 1, y - 1, 1, h - 1, 0x4d5f2f); }
});
const earthTile = () => tile(2, 0x43382c, (put, r) => {
  for (let i = 0; i < 240; i++) put(r.int(TILE), r.int(TILE), 8 + r.int(26), 3 + r.int(7), r.pick([0x3d3328, 0x493e31, 0x382f25]));
  for (let i = 0; i < 420; i++) put(r.int(TILE), r.int(TILE), 3 + r.int(9), 1, r.pick([0x302820, 0x544839]));
  for (let i = 0; i < 90; i++) { const x = r.int(TILE), y = r.int(TILE), w = 2 + r.int(4); put(x, y + 2, w + 1, 2, 0x2f241a), put(x, y, w, 3, 0x6b6152), put(x, y, w - 1, 1, 0x8b806c); }
});
const mudTile = () => tile(3, 0x3b2f22, (put, r) => {
  for (let i = 0; i < 260; i++) put(r.int(TILE), r.int(TILE), 6 + r.int(20), 2 + r.int(6), r.pick([0x34291e, 0x43362a, 0x2f251b]));
  for (let i = 0; i < 420; i++) put(r.int(TILE), r.int(TILE), 3 + r.int(7), 1, r.pick([0x6d5930, 0x8a7240, 0x574627]));
});
const stubbleTile = () => tile(4, 0x54432a, (put, r) => {
  for (let y = 0; y < TILE; y += 16) { for (let x = 0; x < TILE; x += 14 + r.int(16)) put(x, y + r.int(3), 10 + r.int(18), 5, r.pick([0x47381f, 0x4b3b24])); for (let x = 0; x < TILE; x += 3 + r.int(4)) put(x, y + 6 + r.int(3), 1, 4 + r.int(4), r.pick([0x9a7f42, 0xb39650, 0x7a6334])); }
});

const SHADE = /* glsl */ `
uniform sampler2D tWhat, tGrass, tEarth, tMud, tStub; uniform vec4 uBox; varying vec3 vW;
float vh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(vh(i), vh(i + vec2(1, 0)), f.x), mix(vh(i + vec2(0, 1)), vh(i + vec2(1, 1)), f.x), f.y); }`;
const PICK = /* glsl */ `
{
  // (Edges are worked out on the pictures' own pixels, so a border is as chunky as everything else.)
  vec2 at = (floor(vW.xz * ${PX}.0) + 0.5) / ${PX}.0, tv = vW.xz * ${(PX / TILE).toFixed(5)};
  vec4 k = texture2D(tWhat, (at - uBox.xy) / uBox.zw);
  float n = (vn(at * 2.1) - 0.5) * 0.16 + (vn(at * 9.0) - 0.5) * 0.09, big = vn(at * 0.11) * 0.6 + vn(at * 0.31) * 0.4;
  vec3 gr = texture2D(tGrass, tv).rgb;
  gr = mix(gr, gr * vec3(1.32, 1.14, 0.86) + vec3(0.02, 0.012, 0.0), smoothstep(0.5, 0.62, big)) * mix(0.84, 1.08, step(0.42, big + n));
  vec3 c = gr;
  float road = k.r + n, lip = 0.03;
  if (k.g + n > 0.5) c = texture2D(tMud, tv).rgb * 0.92;
  if (k.a + n * 0.5 > 0.5) c = texture2D(tStub, tv).rgb;
  if (k.b + n * 0.8 > 0.5) c = mix(texture2D(tMud, tv).rgb, texture2D(tEarth, tv).rgb, step(0.55, big + n)) * 0.9;
  if (road > 0.5) {
    c = texture2D(tEarth, tv).rgb;
    float in2 = (k.r - 0.5) * 4.0;
    if (abs(in2 - 1.0 + n * 2.0) < 0.24) c *= 0.74;
    if (road < 0.5 + lip * 1.4) c *= 0.7;
  } else if (road > 0.5 - lip) c *= 0.8;
  diffuseColor.rgb = c;
}`;

export interface Floor { mesh: THREE.Mesh; dispose(): void }
export function buildFloor(m: GameMap, v: Vale): Floor {
  const S = v.skirt, x0 = -S, z0 = -S, sw = m.w + S * 2, sh = m.h + S * 2, W = sw * PER, H = sh * PER, d = new Uint8Array(W * H * 4), q = (t: number) => Math.max(0, Math.min(255, Math.round((0.5 + t / 4) * 255)));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = x0 + (i + 0.5) / PER, z = z0 + (j + 0.5) / PER, o = (j * W + i) * 4;
    d[o] = q(Math.max(-2, roadAt(v, x, z)));
    let crop = -2, mud = -2, stub = -2;
    for (const f of v.fields) { const e = inField(f, x, z); if (f.mat === 'crop') crop = Math.max(crop, e); else if (f.mat === 'mud') mud = Math.max(mud, e); else stub = Math.max(stub, e); }
    (d[o + 1] = q(mud)), (d[o + 2] = q(crop)), (d[o + 3] = q(stub));
  }
  const what = new THREE.DataTexture(d, W, H);
  (what.magFilter = what.minFilter = THREE.LinearFilter), (what.needsUpdate = true);
  const maps = { tWhat: what, tGrass: grassTile(), tEarth: earthTile(), tMud: mudTile(), tStub: stubbleTile() };
  const g = new THREE.PlaneGeometry(sw, sh, Math.round(sw / 4), Math.round(sh / 4));
  g.rotateX(-Math.PI / 2), g.translate(x0 + sw / 2, 0, z0 + sh / 2);
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, hillAt(m.w, m.h, p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const mat = toonize(new THREE.MeshLambertMaterial({ color: 0xffffff })), was = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh2, r) => {
    was.call(mat, sh2, r);
    for (const [k, t] of Object.entries(maps)) sh2.uniforms[k] = { value: t };
    sh2.uniforms.uBox = { value: new THREE.Vector4(x0, z0, sw, sh) };
    sh2.vertexShader = 'varying vec3 vW;\n' + sh2.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;');
    sh2.fragmentShader = SHADE + '\n' + sh2.fragmentShader.replace('#include <map_fragment>', PICK);
  };
  mat.customProgramCacheKey = () => 'vale-floor';
  const mesh = new THREE.Mesh(g, mat);
  mesh.receiveShadow = true;
  return { mesh, dispose: () => (g.dispose(), mat.dispose(), Object.values(maps).forEach((t) => t.dispose())) };
}
