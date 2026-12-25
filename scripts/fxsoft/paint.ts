// The software painter: bodies (as scripts/herosoft/soft.ts does), then the effects' facets.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const KEY = V(-0.5, 0.62, 0.6).normalize();
export function draw(s: any, group: THREE.Object3D, cam: THREE.PerspectiveCamera, eff: any): Uint8Array {
  const W = s.w, H = s.h, N = W * H, zb = new Float32Array(N).fill(1e9), col = new Float32Array(N * 3), tag = new Float32Array(N), shadow = new Uint8Array(N);
  const view = cam.matrixWorldInverse, vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, view);
  const v = V(), w = V(), nm = V();
  const P = (x: number, y: number, z: number): [number, number, number] => { v.set(x, y, z).applyMatrix4(view); const d = -v.z; v.applyMatrix4(cam.projectionMatrix); return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H, d]; };
  const fill = (a: number[], b: number[], c: number[], put: (i: number, z: number, p: number, q: number, r: number, x: number, y: number) => void) => {
    if (a[2] < 0.5 || b[2] < 0.5 || c[2] < 0.5) return;
    const A = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(A) < 1e-9) return;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, r = ((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])) / A, q = ((px - a[0]) * (c[1] - a[1]) - (py - a[1]) * (c[0] - a[0])) / A, p = 1 - q - r; if (p >= 0 && q >= 0 && r >= 0) put(y * W + x, p * a[2] + q * b[2] + r * c[2], p, q, r, x, y); }
  };
  const flat = (a: number[], b: number[], c: number[], C: number[], t = 1) => fill(a, b, c, (i, z) => { if (z < zb[i]) (zb[i] = z), col.set(C, i * 3), (tag[i] = t); });
  // The floor: depth and a mottled earth.
  const g0 = P(0, 0, 0), under = new Float32Array(N * 3), inv = new THREE.Matrix4().copy(cam.projectionMatrix).invert(), wm = cam.matrixWorld, eye = V().setFromMatrixPosition(wm);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; v.set(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2, 0.5).applyMatrix4(inv).applyMatrix4(wm).sub(eye).normalize();
    if (v.y > -1e-3) { under.set([0.3, 0.34, 0.4], i * 3); continue; }
    const k = -eye.y / v.y, X = eye.x + v.x * k, Z = eye.z + v.z * k, d = V(X, 0, Z).applyMatrix4(view); zb[i] = -d.z;
    const q = Math.sin(Math.floor(X * 2.5) * 12.9 + Math.floor(Z * 2.5) * 78.2) * 43758.5, r = q - Math.floor(q), m = 0.86 + 0.14 * r, wet = (s.water ?? []).some((o: any) => X > o.x && X < o.x + o.w && Z > o.y && Z < o.y + o.h);
    under.set(wet ? [0.13 * m, 0.24 * m, 0.27 * m] : [0.34 * m, 0.32 * m, 0.22 * m], i * 3);
    for (const a of s.teles ?? []) {
      const round = a.radius > 0 && !(a.range > 0 && a.arc > 0) ? true : ['slam', 'hex', 'net', 'lob', 'torch'].includes(a.kind);
      const on = round ? Math.hypot(X - a.cx, Z - a.cy) < a.radius : (() => { const dx = X - a.ox, dz = Z - a.oy, L = dx * a.dx + dz * a.dy, S = Math.abs(dx * a.dy - dz * a.dx); return L > 0.3 && L < a.range && S < Math.max(0.2, Math.tan((a.arc * Math.PI) / 360) * L); })();
      if (on) under.set([0.62, 0.12, 0.08], i * 3);
    }
  }
  const box = (x: number, z: number, wd: number, dp: number, h: number, C: number[]) => { const p = (a: number, b: number, c: number) => P(x + a * wd, b * h, z + c * dp); const q = (a: any, b: any, c: any, d: any, m: number) => { const D = C.map((e) => e * m); flat(a, b, c, D), flat(a, c, d, D); }; q(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1), 1); q(p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), p(0, 1, 0), 1.3); q(p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0), 1.1); q(p(1, 0, 1), p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), 0.7); };
  for (const b of s.walls ?? []) box(b.x, b.y, b.w, b.h, 2.6, [0.42, 0.41, 0.42]);
  for (const r of s.rounds ?? []) box(r.x - r.r, r.y - r.r, r.r * 2, r.r * 2, 2.6, [0.42, 0.41, 0.42]);
  for (const e of s.boards ?? []) { const c = Math.atan2(e.fx, e.fy); const bx = e.x + e.fx * 0.42, bz = e.y + e.fy * 0.42, sx = Math.cos(c) * 0.42, sz = -Math.sin(c) * 0.42; flat(P(bx - sx, 0.25, bz - sz), P(bx + sx, 0.25, bz + sz), P(bx + sx, 1.25, bz + sz), [0.45, 0.31, 0.18]); flat(P(bx - sx, 0.25, bz - sz), P(bx + sx, 1.25, bz + sz), P(bx - sx, 1.25, bz - sz), [0.5, 0.35, 0.2]); }
  group.updateMatrixWorld(true);
  group.traverseVisible((o: any) => {
    if (!o.isMesh || !o.geometry.index) return;
    const g = o.geometry as THREE.BufferGeometry, A = g.getAttribute('position'), n = A.count, ix = g.index!.array, u = o.material.uniforms, lum = g.getAttribute('lum'), Nn = g.getAttribute('normal'), pa = g.getAttribute('paint'), si = g.getAttribute('skinIndex'), two = o.material.side === THREE.DoubleSide;
    if (!lum && !pa) return;
    const S: number[][] = [], shad: number[][] = [], nx = new Float32Array(n * 3), nmats = new Map<any, THREE.Matrix3>(), vr = new THREE.Matrix3().setFromMatrix4(view);
    for (let i = 0; i < n; i++) {
      const M = o.isSkinnedMesh ? o.skeleton.bones[si.getX(i)].matrixWorld : o.matrixWorld;
      w.fromBufferAttribute(A, i).applyMatrix4(M); S.push(P(w.x, w.y, w.z));
      const k = w.y / 20; shad.push(P(w.x + 9 * k, 0, w.z - 11 * k));
      if (Nn) { let q = nmats.get(M); if (!q) nmats.set(M, (q = new THREE.Matrix3().getNormalMatrix(M))); nm.fromBufferAttribute(Nn, i).applyMatrix3(q).normalize().applyMatrix3(vr); nx[i * 3] = nm.x, nx[i * 3 + 1] = nm.y, nx[i * 3 + 2] = nm.z; }
    }
    const pd = u.tPaint?.value.image.data as Uint8Array, T = (r: number, i: number) => { const k = (r * 6 + i) * 4; return [pd[k] / 255, pd[k + 1] / 255, pd[k + 2] / 255, pd[k + 3] / 255]; };
    for (let t = 0; t < ix.length; t += 3) {
      const a = ix[t], b = ix[t + 1], c = ix[t + 2], area = (S[b][0] - S[a][0]) * (S[c][1] - S[a][1]) - (S[b][1] - S[a][1]) * (S[c][0] - S[a][0]), front = area < 0;
      if (!lum) fill(shad[a], shad[b], shad[c], (i, z) => { if (z < zb[i] + 0.3) shadow[i] = 1; });
      if (!front && !two) continue;
      fill(S[a], S[b], S[c], (i, z, p, q, r) => {
        if (z >= zb[i]) return; zb[i] = z;
        if (lum) { const L = p * lum.getX(a) + q * lum.getX(b) + r * lum.getX(c); col.set(L > 0.8 ? [1, 0.99, 0.94] : L > 0.45 ? [0.72, 0.79, 0.89] : [0.42, 0.49, 0.62], i * 3), (tag[i] = 0.8); return; }
        let X = p * nx[a * 3] + q * nx[b * 3] + r * nx[c * 3], Y = p * nx[a * 3 + 1] + q * nx[b * 3 + 1] + r * nx[c * 3 + 1], Z = p * nx[a * 3 + 2] + q * nx[b * 3 + 2] + r * nx[c * 3 + 2]; const l = Math.hypot(X, Y, Z) || 1; X /= l, Y /= l, Z /= l;
        if (!front) (X = -X), (Y = -Y), (Z = -Z);
        const R = pa.getX(c), kind = T(R, 0)[3], d = X * KEY.x + Y * KEY.y + Z * KEY.z; let vv = d * 0.5 + 0.5; vv -= Math.max(0, -Y) * 0.16;
        let C = vv > 0.8 ? T(R, 3) : vv > 0.575 ? T(R, 2) : vv > 0.36 ? T(R, 1) : T(R, 0);
        if (vv > 0.955) C = T(R, 4); if (kind > 0.9) C = T(R, 0);
        col[i * 3] = C[0], col[i * 3 + 1] = C[1], col[i * 3 + 2] = C[2], (tag[i] = 1);
      });
    }
  });
  // The ground facets, over the floor, under what stands.
  for (const F of [eff.ground, eff.solid]) {
    const pos = F.pos as Float32Array, tone = F.tone as Uint8Array, gr = F === eff.ground;
    for (let i = 0; i < F.n; i++) {
      const q = i * 9, j = i * 4, C = [tone[j] / 255, tone[j + 1] / 255, tone[j + 2] / 255], a8 = tone[j + 3];
      const A = P(pos[q], pos[q + 1], pos[q + 2]), B = P(pos[q + 3], pos[q + 4], pos[q + 5]), D = P(pos[q + 6], pos[q + 7], pos[q + 8]);
      fill(A, B, D, (k, z, _p, _q, _r, x, y) => {
        if (gr) { if (z > zb[k] + 0.15 || tag[k]) return; const al = a8 / 255; for (let c = 0; c < 3; c++) under[k * 3 + c] = under[k * 3 + c] * (1 - al) + C[c] * al; return; }
        if (z >= zb[k]) return;
        const b2 = (X: number, Y: number) => { const f = X * 0.5 + Y * Y * 0.75; return f - Math.floor(f); };
        if (a8 < 252 && b2(Math.floor(x / 2), Math.floor((H - y) / 2)) * 0.25 + b2(x, H - y) >= a8 / 255) return;
        zb[k] = z, col.set(C, k * 3), (tag[k] = a8 === 254 ? 1 : 0.8);
      });
    }
  }
  const px = new Uint8Array(N * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, a = tag[i], G = shadow[i] && !a ? 0.55 : 1; let o = [under[i * 3] * G, under[i * 3 + 1] * G, under[i * 3 + 2] * G], me = a > 0.93 ? 1 : 0, n = 0, over = 0, same = 0; const s3 = [0, 0, 0];
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!(tag[j] > 0.93)) continue; n++; for (let c = 0; c < 3; c++) s3[c] += col[j * 3 + c]; if (me) { if (zb[i] - zb[j] > 0.075) over = 1; if (Math.hypot(col[j * 3] - col[i * 3], col[j * 3 + 1] - col[i * 3 + 1], col[j * 3 + 2] - col[i * 3 + 2]) < 0.02) same++; } }
    if (a > 0.7 && a < 0.9) o = [col[i * 3], col[i * 3 + 1], col[i * 3 + 2]];
    else { if (me && n < 2) me = 0; if (me) o = over ? [col[i * 3] * 0.36, col[i * 3 + 1] * 0.34, col[i * 3 + 2] * 0.42] : same < 1 && n > 3 ? s3.map((q) => q / n) : [col[i * 3], col[i * 3 + 1], col[i * 3 + 2]]; else if (n > 0) o = [s3[0] / n * 0.13 + 0.016, s3[1] / n * 0.13 + 0.012, s3[2] / n * 0.13 + 0.024]; }
    for (let c = 0; c < 3; c++) px[i * 3 + c] = Math.max(0, Math.min(255, Math.round(o[c] * 255)));
  }
  return px;
}
