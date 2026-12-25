// The crisp goblins' layer by a small software painter, in Node: their own shapes, bones, paints and light, the last pass's outline
// (crisp/laypass.ts) and the blood's facets (effects/facets.ts). Near the game's own to a tone; judge the last pictures on the page.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export interface Pic { w: number; h: number; /** Colour, and how much of the ground behind shows: 0 none of it, 255 all, between for a shadow. */ rgb: Uint8Array; thru: Uint8Array; tris: number }
export function paint(group: THREE.Object3D, cam: THREE.PerspectiveCamera, W: number, H: number, floor = 0, low = false): Pic {
  const N = W * H, zb = new Float32Array(N).fill(1e9), col = new Float32Array(N * 3), tag = new Float32Array(N), shade = new Uint8Array(N), under = new Int32Array(N).fill(-1);
  const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), view = cam.matrixWorldInverse, vr = new THREE.Matrix3().setFromMatrix4(view);
  let tris = 0;
  const fill = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, put: (i: number, a: number, b: number, c: number) => void) => {
    const A = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(A) < 1e-9) return;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, c = ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) / A, b = ((px - ax) * (cy - ay) - (py - ay) * (cx - ax)) / A, a = 1 - b - c; if (a >= 0 && b >= 0 && c >= 0) put(y * W + x, a, b, c); }
  };
  const flat = (v: THREE.Vector3): [number, number, number] => { const z = -v.clone().applyMatrix4(view).z; v.applyMatrix4(vp); return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H, z]; };
  group.updateMatrixWorld(true);
  const facets: THREE.Mesh[] = [];
  group.traverseVisible((q) => {
    const o = q as THREE.SkinnedMesh, g = o.geometry as THREE.BufferGeometry, u = (o.material as THREE.ShaderMaterial)?.uniforms;
    if (!o.isMesh) return;
    if ((g as THREE.InstancedBufferGeometry).isInstancedBufferGeometry) return void facets.push(o);
    const P = g.getAttribute('position'), n = P.count, lum = g.getAttribute('lum'), Nn = g.getAttribute('normal'), pa = g.getAttribute('paint'), si = g.getAttribute('skinIndex'), two = (o.material as THREE.Material).side === THREE.DoubleSide, ix = g.index!.array;
    if (!lum && !pa) return;
    const s = new Float32Array(n * 3), nx = new Float32Array(n * 3), sh = new Float32Array(n * 2), v = V(), w = V(), nm = V(), mats = new Map<THREE.Matrix4, THREE.Matrix3>();
    for (let i = 0; i < n; i++) {
      const M = o.isSkinnedMesh ? o.skeleton.bones[si.getX(i)].matrixWorld : o.matrixWorld;
      v.fromBufferAttribute(P, i).applyMatrix4(M), w.copy(v), s.set(flat(v), i * 3);
      const k = (w.y - floor) / 20; w.x += 11 * k, w.z -= 7 * k, w.y = floor, sh.set(flat(w).slice(0, 2), i * 2);
      if (Nn) { let q = mats.get(M); if (!q) mats.set(M, (q = new THREE.Matrix3().getNormalMatrix(M))); nm.fromBufferAttribute(Nn, i).applyMatrix3(q).normalize().applyMatrix3(vr).toArray(nx, i * 3); }
    }
    const pd = u.tPaint?.value.image.data as Uint8Array, fl = u.uFl?.value ?? 0, lit = u.uLit.value as THREE.Color, K = u.uKey?.value as THREE.Vector3, L3 = [lit.r, lit.g, lit.b], tagv = u.uTag?.value ?? 0.8, far = u.uFar?.value ?? 0, T = (r: number, i: number) => { const k = (r * 6 + i) * 4; return [pd[k] / 255, pd[k + 1] / 255, pd[k + 2] / 255]; };
    for (let t = 0; t < ix.length; t += 3) {
      const a = ix[t], b = ix[t + 1], c = ix[t + 2];
      tris++;
      if (!lum && o.castShadow) fill(sh[a * 2], sh[a * 2 + 1], sh[b * 2], sh[b * 2 + 1], sh[c * 2], sh[c * 2 + 1], (i) => (shade[i] = 1));
      const front = (s[b * 3] - s[a * 3]) * (s[c * 3 + 1] - s[a * 3 + 1]) - (s[b * 3 + 1] - s[a * 3 + 1]) * (s[c * 3] - s[a * 3]) < 0;
      if (!front && !two) continue;
      fill(s[a * 3], s[a * 3 + 1], s[b * 3], s[b * 3 + 1], s[c * 3], s[c * 3 + 1], (i, p, q, r) => {
        const z = p * s[a * 3 + 2] + q * s[b * 3 + 2] + r * s[c * 3 + 2];
        if (z >= zb[i]) return;
        zb[i] = z;
        if (lum) { const l = p * lum.getX(a) + q * lum.getX(b) + r * lum.getX(c); return void (col.set((l > 0.8 ? [1, 0.99, 0.94] : l > 0.45 ? [0.72, 0.79, 0.89] : [0.42, 0.49, 0.62]).map((e, j) => e * Math.max(0.7, L3[j])), i * 3), (tag[i] = 0.8)); }
        const m = [0, 1, 2].map((j) => p * nx[a * 3 + j] + q * nx[b * 3 + j] + r * nx[c * 3 + j]), l = (Math.hypot(...m) || 1) * (front ? 1 : -1), [X, Y, Z] = m.map((e) => e / l), R = pa.getX(c), kind = pd[R * 6 * 4 + 3] / 255, d = X * K.x + Y * K.y + Z * K.z, vv = d * 0.5 + 0.5 - Math.max(0, -Y) * 0.16 + far * 0.13;
        let C = vv > 0.8 ? T(R, 3) : vv > 0.575 ? T(R, 2) : vv > 0.36 ? T(R, 1) : T(R, 0);
        if (kind > 0.3 ? -K.z + 2 * d * Z > 0.9 : vv > 0.955) C = T(R, 4);
        if (X > 0.5 && Z < 0.62 && Y > -0.35 && vv <= 0.575) C = T(R, 5);
        C = kind > 0.9 ? T(R, 0) : C.map((e, j) => e * L3[j]);
        if (fl > 2.5) C = C.map((e) => e * 0.28 + 0.012);
        else if (fl > 1.5) C = (vv > 0.8 ? [0.86, 0.96, 1] : vv > 0.575 ? [0.58, 0.78, 0.92] : vv > 0.36 ? [0.36, 0.55, 0.76] : [0.2, 0.34, 0.55]).map((e, j) => e * Math.max(0.6, L3[j]));
        else if (fl > 0.5 && kind < 0.9) C = vv > 0.575 ? [1, 1, 1] : vv > 0.36 ? [0.95, 0.92, 0.82] : [0.62, 0.64, 0.74];
        col.set(C, i * 3), (tag[i] = tagv);
      });
    }
  });
  for (const o of facets) {
    const g = o.geometry as THREE.InstancedBufferGeometry, p = (g.getAttribute('a') as THREE.InterleavedBufferAttribute).data.array, t = g.getAttribute('tone').array, solid = (o.material as THREE.Material).depthWrite;
    for (let k = 0; k < g.instanceCount; k++) {
      const c = [0, 3, 6].map((j) => flat(V(p[k * 9 + j], p[k * 9 + j + 1], p[k * 9 + j + 2]))), C = (t[k * 4] << 16) | (t[k * 4 + 1] << 8) | t[k * 4 + 2];
      fill(c[0][0], c[0][1], c[1][0], c[1][1], c[2][0], c[2][1], (i, a, b, d) => { const z = a * c[0][2] + b * c[1][2] + d * c[2][2]; if (solid) { if (z < zb[i]) (zb[i] = z), (tag[i] = 0.5), col.set([(C >> 16) / 255, ((C >> 8) & 255) / 255, (C & 255) / 255], i * 3); } else if (tag[i] < 0.4) under[i] = C; });
    }
  }
  const rgb = new Uint8Array(N * 3), thru = new Uint8Array(N), F = (j: number) => tag[j] > 0.93, away = (z: number) => (low ? Math.min(1, Math.max(0, (z - 19) / 7)) : 0), pow = (e: number) => Math.max(0, e) ** (1 / 1.14);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, a = tag[i];
    let o: number[] | null = under[i] >= 0 ? [(under[i] >> 16) / 255, ((under[i] >> 8) & 255) / 255, (under[i] & 255) / 255].map((e) => e * (shade[i] ? 0.62 : 1)) : null, me = F(i), n = 0, over = 0, same = 0, sun = 0, by = zb[i];
    const s3 = [0, 0, 0];
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!F(j)) continue; n++, (by = Math.min(by, zb[j])), (sun += dx > 0 || dy > 0 ? 1 : -1); for (let c = 0; c < 3; c++) s3[c] += col[j * 3 + c]; if (me) { if (zb[i] - zb[j] > 0.075) over = 1; if (Math.hypot(col[j * 3] - col[i * 3], col[j * 3 + 1] - col[i * 3 + 1], col[j * 3 + 2] - col[i * 3 + 2]) < 0.02) same++; } }
    const c3 = [col[i * 3], col[i * 3 + 1], col[i * 3 + 2]];
    if (a > 0.4 && a < 0.9) o = c3;
    else { if (me && n < 2) me = false; if (me) o = over ? [0.36, 0.34, 0.42].map((m, j) => c3[j] * (m + ([0.62, 0.6, 0.65][j] - m) * away(zb[i]))) : same < 1 && n > 3 ? s3.map((q) => q / n) : c3; else if (n > 0) { const l = s3.map((q) => q / n), k = sun > 0 && l[0] * 0.3 + l[1] * 0.59 + l[2] * 0.11 > 0.17 ? away(by) : 0; o = l.map((q, j) => (q * 0.13 + [0.016, 0.012, 0.024][j]) * (1 - k) + (q * 1.12 + [0.06, 0.058, 0.04][j]) * k); } }
    thru[i] = o ? 0 : shade[i] ? 150 : 255;
    if (o) for (let c = 0; c < 3; c++) rgb[i * 3 + c] = Math.max(0, Math.min(255, Math.round(pow(o[c]) * 255)));
  }
  return { w: W, h: H, rgb, thru, tris };
}
