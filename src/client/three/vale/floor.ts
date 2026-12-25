/**
 * The valley's ground. Not one painted picture (that is what limits the old maps' size): a small map of what lies where,
 * four tiles to a number, and four little tiling pictures drawn by code, picked between in the shader with ragged edges.
 * So a mile of it costs what a yard does, and a pixel of ground is as big as a pixel of anything else.
 */
import * as THREE from 'three';
import type { GameMap } from '../../../shared/arena';
import { Rng } from '../../../shared/rng';
import { STEP, reliefAt } from '../../../shared/vale/relief';
import { inField, offRoad, type Vale } from '../../../shared/vale/things';
import { toonize } from '../post';
import { hillAt } from './hills';
import { leafLight } from './leaflight';

export const TILE = 256, PX = 32;
const css = (h: number) => '#' + h.toString(16).padStart(6, '0');

export const roadAt = (v: Vale, x: number, y: number): number => v.roads.reduce((k, q) => Math.max(k, q.half - offRoad(q.pts, x, y)), -9);

/** A tiling picture: a base tone, then strokes and specks laid over it, wrapping at the edges. */
export function tile(seed: number, base: number, draw: (put: (x: number, y: number, w: number, h: number, col: number) => void, r: Rng) => void): THREE.CanvasTexture {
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
export const grassTile = () => tile(1, 0x2c3a20, (put, r) => {
  for (let i = 0; i < 260; i++) put(r.int(TILE), r.int(TILE), 6 + r.int(18), 3 + r.int(8), r.pick([0x283620, 0x31401f, 0x2a3820]));
  for (let i = 0; i < 2600; i++) { const x = r.int(TILE), y = r.int(TILE), h = 2 + r.int(4); put(x, y, 1, h, r.pick([0x1f2b18, 0x25331c, 0x394a24, 0x44562a, 0x394a24])); if (r.next() < 0.3) put(x + 1, y - 1, 1, h - 1, 0x4d5f2f); }
});
export const earthTile = () => tile(2, 0x43382c, (put, r) => {
  for (let i = 0; i < 240; i++) put(r.int(TILE), r.int(TILE), 8 + r.int(26), 3 + r.int(7), r.pick([0x3d3328, 0x493e31, 0x382f25]));
  for (let i = 0; i < 420; i++) put(r.int(TILE), r.int(TILE), 3 + r.int(9), 1, r.pick([0x302820, 0x544839]));
  for (let i = 0; i < 90; i++) { const x = r.int(TILE), y = r.int(TILE), w = 2 + r.int(4); put(x, y + 2, w + 1, 2, 0x2f241a), put(x, y, w, 3, 0x6b6152), put(x, y, w - 1, 1, 0x8b806c); }
});
export const mudTile = () => tile(3, 0x3b2f22, (put, r) => {
  for (let i = 0; i < 260; i++) put(r.int(TILE), r.int(TILE), 6 + r.int(20), 2 + r.int(6), r.pick([0x34291e, 0x43362a, 0x2f251b]));
  for (let i = 0; i < 420; i++) put(r.int(TILE), r.int(TILE), 3 + r.int(7), 1, r.pick([0x6d5930, 0x8a7240, 0x574627]));
});
const stubbleTile = () => tile(4, 0x54432a, (put, r) => {
  for (let y = 0; y < TILE; y += 16) { for (let x = 0; x < TILE; x += 14 + r.int(16)) put(x, y + r.int(3), 10 + r.int(18), 5, r.pick([0x47381f, 0x4b3b24])); for (let x = 0; x < TILE; x += 3 + r.int(4)) put(x, y + 6 + r.int(3), 1, 4 + r.int(4), r.pick([0x9a7f42, 0xb39650, 0x7a6334])); }
});

const SHADE = /* glsl */ `
uniform sampler2D tWhat, tGrass, tEarth, tMud, tStub; uniform vec4 uBox; varying vec3 vW; float leafy = 1.0;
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
  // (Grass takes only so much lamplight; the road and bare earth as much as they are given: leaflight.ts.)
  if (road > 0.5 || k.g + n > 0.5 || k.a + n * 0.5 > 0.5) leafy = 0.0;
  diffuseColor.rgb = c;
}`;

/** The ground's height for drawing: the valley's own hills, or a test piece's painted ones past its edge. */
export const groundUp = (m: GameMap, v: Vale) => (x: number, z: number): number => (v.relief ? reliefAt(v, m.w, m.h, x, z) : hillAt(m.w, m.h, x, z));

/** What lies where, `per` numbers to a tile, each how far inside a thing's edge the spot is (road, mud, crop, stubble). Only worked out near something. */
function whatLies(m: GameMap, v: Vale, per: number): THREE.DataTexture {
  const S = v.skirt, W = (m.w + S * 2) * per, H = (m.h + S * 2) * per, d = new Uint8Array(W * H * 4), q = (t: number) => Math.max(0, Math.min(255, Math.round((0.5 + t / 4) * 255)));
  const each = (x0: number, y0: number, x1: number, y1: number, k: number, at: (x: number, y: number) => number) => {
    const i0 = Math.max(0, Math.floor((x0 + S - 2) * per)), i1 = Math.min(W - 1, Math.ceil((x1 + S + 2) * per)), j0 = Math.max(0, Math.floor((y0 + S - 2) * per)), j1 = Math.min(H - 1, Math.ceil((y1 + S + 2) * per));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const o = (j * W + i) * 4 + k, n = q(at((i + 0.5) / per - S, (j + 0.5) / per - S)); if (n > d[o]) d[o] = n; }
  };
  for (const { pts, half } of v.roads) for (let n = 1; n < pts.length; n++) {
    // (A long leg in short ones, so the box round it stays small.)
    const a = pts[n - 1], b = pts[n], cut = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12));
    for (let c = 0; c < cut; c++) {
      const at = (t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }), p = at(c / cut), e = at((c + 1) / cut), leg = [p, e];
      each(Math.min(p.x, e.x) - half, Math.min(p.y, e.y) - half, Math.max(p.x, e.x) + half, Math.max(p.y, e.y) + half, 0, (x, y) => half - offRoad(leg, x, y));
    }
  }
  for (const f of v.fields) each(f.x, f.y, f.x + f.w, f.y + f.h, f.mat === 'mud' ? 1 : f.mat === 'crop' ? 2 : 3, (x, y) => inField(f, x, y));
  const t = new THREE.DataTexture(d, W, H);
  (t.magFilter = t.minFilter = THREE.LinearFilter), (t.needsUpdate = true);
  return t;
}

/** Ground in one square, `n` steps a side, on the very lattice the heights are kept on (relief.ts). */
function square(x0: number, z0: number, w: number, h: number, up: (x: number, z: number) => number): THREE.PlaneGeometry {
  const g = new THREE.PlaneGeometry(w, h, Math.round(w / STEP), Math.round(h / STEP));
  g.rotateX(-Math.PI / 2), g.translate(x0 + w / 2, 0, z0 + h / 2);
  const p = g.getAttribute('position') as THREE.BufferAttribute, n = g.getAttribute('normal') as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), dx = up(x + 2, z) - up(x - 2, z), dz = up(x, z + 2) - up(x, z - 2), l = Math.hypot(dx, 4, dz);
    p.setY(i, up(x, z)), n.setXYZ(i, -dx / l, 4 / l, -dz / l);
  }
  g.computeBoundingSphere();
  return g;
}

export interface Floor { group: THREE.Group; dispose(): void }
/** The floor, a little at a time: a step is some tens of milliseconds on a phone at most (warm.ts). */
export function* floorSteps(m: GameMap, v: Vale): Generator<void, Floor> {
  const S = v.skirt, x0 = -S, z0 = -S, sw = m.w + S * 2, sh = m.h + S * 2, up = groundUp(m, v);
  const maps = { tWhat: whatLies(m, v, m.w > 200 ? 2 : 4), tGrass: grassTile(), tEarth: earthTile(), tMud: mudTile(), tStub: stubbleTile() };
  yield;
  const mat = toonize(new THREE.MeshLambertMaterial({ color: 0xffffff })), was = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh2, r) => {
    was.call(mat, sh2, r);
    for (const [k, t] of Object.entries(maps)) sh2.uniforms[k] = { value: t };
    sh2.uniforms.uBox = { value: new THREE.Vector4(x0, z0, sw, sh) };
    sh2.vertexShader = 'varying vec3 vW;\n' + sh2.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;');
    sh2.fragmentShader = SHADE + '\n' + sh2.fragmentShader.replace('#include <map_fragment>', PICK);
  };
  mat.customProgramCacheKey = () => 'vale-floor';
  leafLight(mat, 'ground');
  const group = new THREE.Group(), BLOCK = 128;
  for (let z = z0; z < z0 + sh; z += BLOCK) for (let x = x0; x < x0 + sw; x += BLOCK) {
    const mesh = new THREE.Mesh(square(x, z, Math.min(BLOCK, x0 + sw - x), Math.min(BLOCK, z0 + sh - z), up), mat);
    (mesh.receiveShadow = true), (mesh.matrixAutoUpdate = false), group.add(mesh);
    yield;
  }
  return { group, dispose: () => (group.children.forEach((c) => (c as THREE.Mesh).geometry.dispose()), mat.dispose(), Object.values(maps).forEach((t) => t.dispose())) };
}
