/**
 * Wickhold's ground: cobbles, and flags, earth, mud and grass laid over them (shared/vale/wickhold/ground.ts `paving`), each a small
 * tiling picture drawn by code, picked between in the shader with ragged edges, as the valley's is (../floor.ts). It is cut on
 * the very lines its heights are kept on (shared/vale/grid.ts), so a stair's foot is where the wall says.
 */
import * as THREE from 'three';
import type { GameMap } from '../../../../shared/arena';
import { heightsOf } from '../../../../shared/vale/grid';
import type { Pave } from '../../../../shared/vale/things';
import { toonize } from '../../post';
import { PX, TILE, earthTile, grassTile, mudTile, tile, type Floor } from '../floor';

/** Setts: rows a quarter tile deep, each stone its own width and grey, its top edge caught by the light, black between. */
const cobbles = () => tile(21, 0x211f1d, (put, r) => {
  const H = 8;
  for (let y = 0; y < TILE; y += H) for (let x = -r.int(8); x < TILE - 4; ) {
    const w = Math.min(9 + r.int(8), TILE - x), c = r.pick([0x47443f, 0x413e3a, 0x4c4842, 0x3b3935, 0x45413b, 0x514c44, 0x3f3d3b]), dy = r.int(2);
    put(x + 1, y + 1 + dy, w - 2, H - 2 - dy, c), put(x + 2, y + dy, w - 4, 1, c);
    put(x + 2, y + 1 + dy, w - 4, 1, c + 0x121110), put(x + 1, y + H - 2, w - 2, 1, c - 0x100f0e);
    if (r.next() < 0.1) put(x + 2 + r.int(4), y + 3, 3, 2, c + 0x0b0b0a);
    x += w;
  }
  for (let i = 0; i < 70; i++) { const x = r.int(TILE), y = r.int(32) * H; put(x, y, 2 + r.int(5), 1, r.pick([0x39402a, 0x2f3622, 0x444a30])); }
});
/** Flagstones: big worn slabs, broken here and there. */
const flags = () => tile(22, 0x26241f, (put, r) => {
  const H = 32;
  for (let y = 0; y < TILE; y += H) for (let x = -r.int(20); x < TILE - 6; ) {
    const w = Math.min(30 + r.int(30), TILE - x), c = r.pick([0x5d584e, 0x565148, 0x645e52, 0x504c45, 0x5a554a]);
    put(x + 1, y + 1, w - 2, H - 2, c), put(x + 1, y + 1, w - 2, 1, c + 0x141310), put(x + 1, y + 1, 1, H - 2, c + 0x0c0b0a), put(x + 1, y + H - 3, w - 2, 2, c - 0x0f0e0d);
    for (let i = 0; i < 6; i++) put(x + 3 + r.int(Math.max(2, w - 10)), y + 4 + r.int(H - 9), 2 + r.int(6), 1 + r.int(2), c + r.pick([0x070706, -0x080807, -0x0b0b0a]));
    if (r.next() < 0.28) { let cx = x + 4 + r.int(Math.max(2, w - 8)); for (let q = 0; q < H - 3; q += 2) put(cx, y + 1 + q, 1, 2, 0x2c2a25), (cx += r.int(3) - 1); }
    x += w;
  }
});

const PICK = /* glsl */ `
{
  vec2 at = (floor(vW.xz * ${PX}.0) + 0.5) / ${PX}.0, tv = vW.xz * ${(PX / TILE).toFixed(5)};
  vec4 k = texture2D(tWhat, (at - uBox.xy) / uBox.zw);
  float n = (vn(at * 2.1) - 0.5) * 0.16 + (vn(at * 9.0) - 0.5) * 0.09, big = vn(at * 0.13) * 0.6 + vn(at * 0.37) * 0.4;
  // (Cobbles worn paler down the middle of things, sunk and dirty in patches.)
  vec3 c = texture2D(tCob, tv).rgb * (big + n > 0.62 ? 1.14 : big + n < 0.36 ? 0.8 : 1.0);
  if (vn(at * 0.7 + 7.0) + n > 0.86) c = mix(c, texture2D(tEarth, tv).rgb * 0.8, 0.7);
  if (k.r > 0.5 + n * 0.12) c = texture2D(tFlag, tv).rgb * (big + n > 0.6 ? 1.08 : 0.94);
  if (k.g + n > 0.5) c = texture2D(tEarth, tv).rgb * (k.g + n < 0.54 ? 0.72 : big + n > 0.5 ? 0.98 : 0.86);
  if (k.b + n > 0.5) c = texture2D(tMud, tv).rgb * (k.b + n < 0.54 ? 0.74 : 0.92);
  if (k.a + n > 0.5) { vec3 gr = texture2D(tGrass, tv).rgb; c = mix(gr, gr * vec3(1.32, 1.14, 0.86) + vec3(0.02, 0.012, 0.0), smoothstep(0.5, 0.62, big)) * (k.a + n < 0.54 ? 0.72 : mix(0.84, 1.08, step(0.42, big + n))); }
  diffuseColor.rgb = c;
}`;
const HEAD = /* glsl */ `
uniform sampler2D tWhat, tCob, tFlag, tEarth, tMud, tGrass; uniform vec4 uBox; varying vec3 vW;
float vh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(vh(i), vh(i + vec2(1, 0)), f.x), mix(vh(i + vec2(0, 1)), vh(i + vec2(1, 1)), f.x), f.y); }`;

const LAYER = { flags: 0, earth: 1, mud: 2, grass: 3 } as const;
/** How far inside a stretch a spot is (tiles; less than 0 outside). */
export function within(p: Pave, x: number, y: number): number {
  if (p.line) { const l2 = p.w * p.w + p.h * p.h || 1, k = Math.max(0, Math.min(1, ((x - p.x) * p.w + (y - p.y) * p.h) / l2)); return p.line - Math.hypot(x - p.x - p.w * k, y - p.y - p.h * k); }
  if (p.round) return (1 - Math.hypot((x - p.x - p.w / 2) / (p.w / 2), (y - p.y - p.h / 2) / (p.h / 2))) * Math.min(p.w, p.h) * 0.5;
  return Math.min(x - p.x, p.x + p.w - x, y - p.y, p.y + p.h - y);
}
const PER = 3;
function whatLies(list: readonly Pave[], x0: number, y0: number, w: number, h: number): THREE.DataTexture {
  const W = w * PER, H = h * PER, d = new Uint8Array(W * H * 4), q = (t: number) => Math.max(0, Math.min(255, Math.round((0.5 + t / 4) * 255)));
  for (const p of list) {
    const m = (p.line ?? 0) + 2, k = LAYER[p.mat], i0 = Math.max(0, Math.floor((p.x - m - x0) * PER)), i1 = Math.min(W - 1, Math.ceil((p.x + p.w + m - x0) * PER)), j0 = Math.max(0, Math.floor((p.y - m - y0) * PER)), j1 = Math.min(H - 1, Math.ceil((p.y + p.h + m - y0) * PER));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const t = within(p, x0 + (i + 0.5) / PER, y0 + (j + 0.5) / PER), o = (j * W + i) * 4;
      // (What is laid later wins: it takes the place of whatever was there.)
      for (let c = 0; c < 4; c++) d[o + c] = c === k ? Math.max(d[o + c], q(t)) : Math.min(d[o + c], q(-t));
    }
  }
  const t = new THREE.DataTexture(d, W, H);
  return (t.magFilter = t.minFilter = THREE.LinearFilter), (t.needsUpdate = true), t;
}

/** The floor, in bands from north to south, so only what is ahead is drawn. */
export function* paveSteps(m: GameMap): Generator<void, Floor> {
  const v = m.vale!, g = v.relief!.grid!, z = heightsOf(g), nx = g.xs.length, ny = g.ys.length, x0 = g.xs[0], y0 = g.ys[0], w = Math.ceil(g.xs[nx - 1] - x0), h = Math.ceil(g.ys[ny - 1] - y0);
  const maps = { tWhat: whatLies(v.town!.pave, x0, y0, w, h), tCob: cobbles(), tFlag: flags(), tEarth: earthTile(), tMud: mudTile(), tGrass: grassTile() };
  yield;
  const mat = toonize(new THREE.MeshLambertMaterial({ color: 0xffffff })), was = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    was.call(mat, sh, r);
    for (const [k, t] of Object.entries(maps)) sh.uniforms[k] = { value: t };
    sh.uniforms.uBox = { value: new THREE.Vector4(x0, y0, w, h) };
    sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;');
    sh.fragmentShader = HEAD + '\n' + sh.fragmentShader.replace('#include <map_fragment>', PICK);
  };
  mat.customProgramCacheKey = () => 'wick-floor';
  const group = new THREE.Group(), BAND = 26;
  for (let a = 0; a < ny - 1; a += BAND) {
    const b = Math.min(ny - 1, a + BAND), pos: number[] = [], ix: number[] = [];
    for (let j = a; j <= b; j++) for (let i = 0; i < nx; i++) pos.push(g.xs[i], z[j * nx + i], g.ys[j]);
    // (Split from the south west corner to the north east, as gridAt has it.)
    for (let j = 0; j < b - a; j++) for (let i = 0; i < nx - 1; i++) { const p = j * nx + i; ix.push(p, p + nx, p + 1, p + 1, p + nx, p + nx + 1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), geo.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)), geo.setIndex(ix), geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, mat);
    (mesh.receiveShadow = true), (mesh.matrixAutoUpdate = false), group.add(mesh);
    yield;
  }
  return { group, dispose: () => (group.children.forEach((c) => (c as THREE.Mesh).geometry.dispose()), mat.dispose(), Object.values(maps).forEach((t) => t.dispose())) };
}
