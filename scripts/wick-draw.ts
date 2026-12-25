// The town remade drawn in plain Node in seconds, no build, no browser: the real geometry through the game's own lens, painted tones and
// haze, no lights or shadows, people as pegs. For composing and modelling; scripts/wick-look.cjs proves it in the browser.
// Usage: npx tsx scripts/wick-draw.ts '[["arrive",38.5,88.8]]' [--only=phone|laptop|high] [--world=new|mid|full] [--spots] [--out=shots/draw]
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { newWorld, CHAPTER_1 } from '../src/shared/story';
import { WORKS } from '../src/shared/works';
import { LAYOUT, townMap, townSpots } from '../src/shared/town';
import { npcAt } from '../src/shared/arena';
import { reliefAt } from '../src/shared/vale/relief';
import { heightsOf } from '../src/shared/vale/grid';
import { pieces, MISSING } from '../src/client/three/vale/wickhold/ground';
import { within } from '../src/client/three/vale/wickhold/floor';
import { Geo } from '../src/client/three/vale/geo';
import { slide, TALL, WIDE_TOWN } from '../src/client/lowview';
LAYOUT.vale = LAYOUT.town = true;
const opt = Object.fromEntries(process.argv.slice(3).filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? '1']; }));
const spots = JSON.parse(process.argv[2]) as [string, number, number][], out = opt.out ?? 'shots/draw'; mkdirSync(out, { recursive: true });
const W0: any = newWorld(), full: any = Object.assign(newWorld(), { rescued: 16, storyDone: [CHAPTER_1.goals.story], works: Object.fromEntries(Object.keys(WORKS).map((k) => [k, 9999])), dens: 99, flags: { 'north-fields': 'farm' } }), mid: any = Object.assign(newWorld(), { rescued: 6, works: { wash: 9999, watch: 400 }, flags: { 'north-fields': 'refugees' } });
const w = opt.world === 'full' ? full : opt.world === 'mid' ? mid : W0, m = townMap(w), v = m.vale!, up = (x: number, z: number) => reliefAt(v, m.w, m.h, x, z);
type Mesh = { p: Float32Array | number[]; c: Uint8Array | number[] };
const meshes: Mesh[] = []; let tris = 0;
for (const { g, what } of pieces(m, up)) { const b = g as any; meshes.push({ p: Float32Array.from(b.pos), c: Uint8Array.from(b.col.map((x: number) => x * 255)) }); tris += g.count; }
console.log('triangles in all', tris, 'missing', [...MISSING].join(' '));
// people
const f = new Geo();
const man = (x: number, z: number, col: number, h = 2.1) => { const r = [col, col, col, col, col] as any, y = up(x, z); f.at(x, y, z); f.limb([[0, 0, 0], [0, h * 0.45, 0], [0, h * 0.78, 0], [0, h * 0.8, 0]], [0.18, 0.26, 0.3, 0.1], r, 7); f.limb([[0, h * 0.8, 0], [0, h * 0.9, 0], [0, h, 0]], [0.12, 0.17, 0.08], [0xb08868, 0xb08868, 0xb08868, 0xc89c78, 0xc89c78], 6); };
for (const n of m.npcs ?? []) { const p = npcAt(n, 3); man(p.x, p.y, n.look === 'child' ? 0x6a5a3a : n.look === 'guard' ? 0x7a3a30 : 0x56607a, n.look === 'child' ? 1.4 : 2.1); }
if (opt.spots) for (const s of townSpots(w)) { f.at(s.x, up(s.x, s.y), s.y); f.beam([0, 0, 0], [0, 4, 0], 0.1, [0xff40ff, 0xff40ff, 0xff40ff, 0xff40ff, 0xff40ff]); }
const FRONT = opt.flip ? true : false;
const PH = TALL.low;
const SIZES: Record<string, [number, number, any]> = { phone: [390, 844, PH], laptop: [1200, 750, opt.wide ? JSON.parse(opt.wide) : WIDE_TOWN.low], high: [390, 844, TALL.high] };
const G = v.relief!.grid!, Z = heightsOf(G), nx = G.xs.length;
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - t) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * t; };
const MAT: Record<string, number[]> = { flags: [90, 85, 75], earth: [62, 52, 41], mud: [55, 44, 32], grass: [48, 60, 33] };
const pave = v.town!.pave;
function ground(x: number, y: number): number[] {
  const n = (vn(x * 2.1, y * 2.1) - 0.5) * 0.64 + (vn(x * 9, y * 9) - 0.5) * 0.36; let c = [68, 64, 59], k = '';
  for (const p of pave) if (within(p, x, y) + n > 0) k = p.mat;
  if (k) c = MAT[k];
  const px = Math.floor(x * 32), py = Math.floor(y * 32); let s = 1;
  if (!k) { const row = Math.floor(py / 8), off = Math.floor(hash(row, 3) * 12), col = Math.floor((px + off) / 12); s = (py % 8 === 0 || (px + off) % 12 === 0) ? 0.55 : 0.88 + hash(row, col) * 0.26; }
  else if (k === 'flags') { const row = Math.floor(py / 32), off = Math.floor(hash(row, 5) * 40), col = Math.floor((px + off) / 42); s = (((py % 32) + 32) % 32 < 1 || (((px + off) % 42) + 42) % 42 < 1) ? 0.6 : 0.92 + hash(row, col) * 0.16; }
  else s = 0.88 + vn(x * 5, y * 5) * 0.24;
  return [c[0] * s, c[1] * s, c[2] * s];
}
const crc = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return (b: Buffer) => { let c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
function png(file: string, W: number, H: number, rgb: Uint8Array) { const raw = Buffer.alloc((W * 3 + 1) * H); for (let y = 0; y < H; y++) raw.set(rgb.subarray(y * W * 3, (y + 1) * W * 3), y * (W * 3 + 1) + 1); const ch = (t: string, d: Buffer) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const b = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); }; const h = Buffer.alloc(13); h.writeUInt32BE(W, 0); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 2; writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', h), ch('IDAT', deflateSync(raw)), ch('IEND', Buffer.alloc(0))])); }
for (const [name, hx, hy] of spots) for (const size of (opt.only ?? 'phone,laptop').split(',')) {
  const [W, H, L] = SIZES[size], hz = up(hx, hy), cx = hx, cy = hy + L.behind, cz = Math.max(hz + L.up, up(hx, hy + L.behind) + 2.6), a = (L.down * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), ff = 1 / Math.tan((L.fov * Math.PI) / 360), sl = slide(L);
  const rgb = new Uint8Array(W * H * 3), zb = new Float32Array(W * H).fill(1e9);
  const horizon = (1 - (Math.tan(a) * ff + sl)) / 2 * H;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = Math.max(0, Math.min(1, y / Math.max(1, horizon))), o = (y * W + x) * 3; rgb[o] = 96 + 60 * k; rgb[o + 1] = 104 + 34 * k; rgb[o + 2] = 118 - 4 * k; }
  let drawn = 0;
  const proj = (X: number, Y: number, Zz: number): [number, number, number] => { const dx = X - cx, dy = Y - cz, dz = Zz - cy, ey = dy * ca - dz * -sa * -1 * -1, d0 = -dz; const fwd = d0 * ca - dy * sa, upw = dy * ca + d0 * sa; void ey; return [dx, upw, fwd]; };
  const tri = (A: number[], B: number[], C: number[], shade: (x: number, y: number, z: number, px: number, py: number) => number[] | null) => {
    // clip near
    let poly = [A, B, C]; const N = 1; const o: number[][] = [];
    for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], ip = p[2] > N, iq = q[2] > N; if (ip) o.push(p); if (ip !== iq) { const t = (N - p[2]) / (q[2] - p[2]); o.push(p.map((x, k) => x + (q[k] - x) * t)); } }
    if (o.length < 3) return; drawn++;
    const s = o.map((p) => { const iz = 1 / p[2]; return [((p[0] * iz * ff * (H / W)) * 0.5 + 0.5) * W, (0.5 - (p[1] * iz * ff + sl) * 0.5) * H, iz, ...p.slice(3).map((x) => x * iz)]; });
    for (let i = 1; i + 1 < s.length; i++) { const [a0, b0, c0] = [s[0], s[i], s[i + 1]]; const ar = (b0[0] - a0[0]) * (c0[1] - a0[1]) - (c0[0] - a0[0]) * (b0[1] - a0[1]); if (Math.abs(ar) < 1e-6) continue;
      const x0 = Math.max(0, Math.floor(Math.min(a0[0], b0[0], c0[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a0[0], b0[0], c0[0]))), y0 = Math.max(0, Math.floor(Math.min(a0[1], b0[1], c0[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(a0[1], b0[1], c0[1])));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, u = ((b0[0] - px) * (c0[1] - py) - (c0[0] - px) * (b0[1] - py)) / ar, vv = ((c0[0] - px) * (a0[1] - py) - (a0[0] - px) * (c0[1] - py)) / ar, t = 1 - u - vv; if (u < 0 || vv < 0 || t < 0) continue; const iz = u * a0[2] + vv * b0[2] + t * c0[2], z = 1 / iz, q = y * W + x; if (z >= zb[q]) continue; const e = [3, 4].map((k) => (u * (a0[k] ?? 0) + vv * (b0[k] ?? 0) + t * (c0[k] ?? 0)) * z), c = shade(e[0], e[1], z, x, y); if (!c) continue; zb[q] = z; const hz2 = Math.max(0, Math.min(1, (z - 34) / 116)) * 0.7; rgb[q * 3] = c[0] * (1 - hz2) + 120 * hz2; rgb[q * 3 + 1] = c[1] * (1 - hz2) + 116 * hz2; rgb[q * 3 + 2] = c[2] * (1 - hz2) + 114 * hz2; } }
  };
  // back faces culled as the game does (front side only)
  const heroL = Math.hypot(L.behind, L.up);
  const all: Mesh[] = [...meshes, { p: (f as any).pos, c: (f as any).col.map((x: number) => x * 255) }];
  const hero = new Geo(); { const r = [0x9a2420, 0x9a2420, 0xb03028, 0xc03a30, 0xd05040] as any; hero.at(hx, hz, hy); hero.limb([[0, 0, 0], [0, 1, 0], [0, 1.75, 0], [0, 1.8, 0]], [0.25, 0.33, 0.4, 0.1], r, 7); hero.limb([[0, 1.8, 0], [0, 2, 0], [0, 2.25, 0]], [0.14, 0.2, 0.08], [0x8a8f98, 0x8a8f98, 0x9aa0a8, 0xb0b6be, 0xc8ced6], 6); } all.push({ p: (hero as any).pos, c: (hero as any).col.map((x: number) => x * 255) });
  for (const me of all) for (let i = 0; i < me.p.length; i += 9) { const P = me.p, A = proj(P[i], P[i + 1], P[i + 2]), B = proj(P[i + 3], P[i + 4], P[i + 5]), C = proj(P[i + 6], P[i + 7], P[i + 8]); if (A[2] < 1 && B[2] < 1 && C[2] < 1) continue; if (A[2] > 190) continue;
    const nxx = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), ny = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), nz = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (nxx * A[0] + ny * A[1] + nz * A[2] > 0 === true ? false : true) { /* facing test below */ }
    const facing = nxx * A[0] + ny * A[1] + nz * A[2]; if (facing < 0 !== FRONT) continue;
    const c = [me.c[i], me.c[i + 1], me.c[i + 2]]; tri(A, B, C, (_a, _b, z, px, py) => { if (me !== all[all.length - 1] && z < heroL + 0.5) { /* the see-through round the hero */ const d = Math.hypot(px - W / 2, py - H * L.feet + 40) / H; if (z < heroL - 1 && d < 0.1 && (px + py) % 2) return null; if (z < 5.5 && (px + py) % 2) return null; } return c; }); }
  for (let j = 0; j + 1 < G.ys.length; j++) for (let i = 0; i + 1 < nx; i++) { const P = (a: number, b: number) => { const X = G.xs[i + a], Y = G.ys[j + b]; return [...proj(X, Z[(j + b) * nx + i + a], Y), X, Y]; }; const p = P(0, 0), q = P(1, 0), r = P(0, 1), s = P(1, 1); if (Math.min(p[2], q[2], r[2], s[2]) > 190) continue; tri(p, r, q, (x, y) => ground(x, y)); tri(q, r, s, (x, y) => ground(x, y)); }
  png(`${out}/${name}-${size}.png`, W, H, rgb); console.log(name, size, 'in view', drawn);
}
