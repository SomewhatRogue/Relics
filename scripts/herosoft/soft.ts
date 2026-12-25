// A hero's or a goblin's sheet drawn in Node by a small software painter: no build, no browser, seconds not minutes. The colours and
// shapes are the game's; the outline and the light are near, not exact, so judge the last pictures with hero-sheet.cjs or the page.
// Usage: scripts/hero-soft.sh <sheet> [--out=shots/soft]   (sheets as scripts/hero-sheet.cjs names them: poses:wand, strip:...; the townsfolk's, folk:town and so on, are folk.ts)
import * as THREE from 'three';
import * as fs from 'fs';
import { CrispHeroes } from '../../src/client/three/crisp/crispheroes';
import { noteKneels } from '../../src/client/kneel';
import { poseHero } from '../../src/client/three/heropose3d';
import { makeR1, poseR1 } from '../../src/client/three/route1figs';
import { newHero } from '../../src/sim/hero';
import { folkSheet } from './folk';
import { playHound } from './kennel';
const { sheetOf } = require('../heromoves.cjs');
const OUT = process.env.SOFT_OUT ?? 'shots/soft', CELLS = require('os').tmpdir() + `/soft-${process.pid}.json`;
const argv = process.argv.slice(2), opt: any = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), '1'] : [a.slice(2, i), a.slice(i + 1)]; }));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const KEY = V(-0.5, 0.62, 0.6).normalize();
function draw(s: any, group: THREE.Object3D, cam: THREE.PerspectiveCamera): { px: Uint8Array; tris: number } {
  const W = s.w, H = s.h, N = W * H, zb = new Float32Array(N).fill(1e9), col = new Float32Array(N * 3), tag = new Float32Array(N), shadow = new Uint8Array(N);
  const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), view = cam.matrixWorldInverse;
  let tris = 0;
  group.updateMatrixWorld(true);
  group.traverseVisible((o: any) => {
    if (!o.isMesh || !o.geometry.index || !o.visible) return;
    const g = o.geometry as THREE.BufferGeometry, P = g.getAttribute('position'), n = P.count, ix = g.index!.array, u = o.material.uniforms, lum = g.getAttribute('lum');
    const Nn = g.getAttribute('normal'), pa = g.getAttribute('paint'), si: any = g.getAttribute('skinIndex'), sw: any = g.getAttribute('skinWeight'), two = o.material.side === THREE.DoubleSide;
    if (!lum && !pa) return;
    const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n), nx = new Float32Array(n * 3), shx = new Float32Array(n), shy = new Float32Array(n), v = V(), w = V(), nm = V(), at = V(), nn = V(), m = new THREE.Matrix4(), nmats = new Map<any, THREE.Matrix3>(), vr = new THREE.Matrix3().setFromMatrix4(view);
    for (let i = 0; i < n; i++) {
      // (A stiff body's points are on one bone each; the townsfolk's skirts are shared between up to four.)
      const many = o.isSkinnedMesh && sw && sw.getX(i) < 0.999 ? 4 : 1;
      const boneOf = (j: number) => (o.isSkinnedMesh ? o.skeleton.bones[si.getComponent(i, j)].matrixWorld : o.matrixWorld);
      w.set(0, 0, 0);
      for (let j = 0; j < many; j++) w.addScaledVector(at.fromBufferAttribute(P, i).applyMatrix4(boneOf(j)), many > 1 ? sw.getComponent(i, j) : 1);
      v.copy(w);
      const zz = v.clone().applyMatrix4(view).z;
      v.applyMatrix4(vp), (sx[i] = (v.x * 0.5 + 0.5) * W), (sy[i] = (0.5 - v.y * 0.5) * H), (sz[i] = -zz);
      const k = w.y / 20; w.x += 9 * k, w.z -= 11 * k, w.y = 0; w.applyMatrix4(vp), (shx[i] = (w.x * 0.5 + 0.5) * W), (shy[i] = (0.5 - w.y * 0.5) * H);
      if (Nn) {
        nm.set(0, 0, 0);
        for (let j = 0; j < many; j++) { const M = boneOf(j); let q = nmats.get(M); if (!q) nmats.set(M, (q = new THREE.Matrix3().getNormalMatrix(M))); nm.addScaledVector(nn.fromBufferAttribute(Nn, i).applyMatrix3(q).normalize(), many > 1 ? sw.getComponent(i, j) : 1); }
        nm.normalize().applyMatrix3(vr); nx[i * 3] = nm.x, nx[i * 3 + 1] = nm.y, nx[i * 3 + 2] = nm.z;
      }
    }
    const pd = u.tPaint?.value.image.data as Uint8Array, fl = u.uFl?.value ?? 0, T = (r: number, i: number) => { const k = (r * 6 + i) * 4; return [pd[k] / 255, pd[k + 1] / 255, pd[k + 2] / 255, pd[k + 3] / 255]; };
    const fill = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, put: (i: number, a: number, b: number, c: number) => void) => {
      const A = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(A) < 1e-9) return;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, c = ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) / A, b = ((px - ax) * (cy - ay) - (py - ay) * (cx - ax)) / A, a = 1 - b - c; if (a >= 0 && b >= 0 && c >= 0) put(y * W + x, a, b, c); }
    };
    for (let t = 0; t < ix.length; t += 3) {
      const a = ix[t], b = ix[t + 1], c = ix[t + 2]; tris++;
      const area = (sx[b] - sx[a]) * (sy[c] - sy[a]) - (sy[b] - sy[a]) * (sx[c] - sx[a]), front = area < 0;
      if (!lum) fill(shx[a], shy[a], shx[b], shy[b], shx[c], shy[c], (i) => (shadow[i] = 1));
      if (!front && !two) continue;
      fill(sx[a], sy[a], sx[b], sy[b], sx[c], sy[c], (i, p, q, r) => {
        const z = p * sz[a] + q * sz[b] + r * sz[c]; if (z >= zb[i]) return;
        zb[i] = z;
        if (lum) { const L = p * lum.getX(a) + q * lum.getX(b) + r * lum.getX(c), k = L > 0.8 ? [1, 0.99, 0.94] : L > 0.45 ? [0.72, 0.79, 0.89] : [0.42, 0.49, 0.62]; col.set(k, i * 3), (tag[i] = 0.8); return; }
        let X = p * nx[a * 3] + q * nx[b * 3] + r * nx[c * 3], Y = p * nx[a * 3 + 1] + q * nx[b * 3 + 1] + r * nx[c * 3 + 1], Z = p * nx[a * 3 + 2] + q * nx[b * 3 + 2] + r * nx[c * 3 + 2]; const l = Math.hypot(X, Y, Z) || 1; X /= l, Y /= l, Z /= l;
        if (!front) (X = -X), (Y = -Y), (Z = -Z);
        const R = pa.getX(c), kind = T(R, 0)[3], d = X * KEY.x + Y * KEY.y + Z * KEY.z, metal = kind > 0.3; let vv = d * 0.5 + 0.5; vv -= Math.max(0, -Y) * 0.16;
        let C = vv > 0.8 ? T(R, 3) : vv > 0.575 ? T(R, 2) : vv > 0.36 ? T(R, 1) : T(R, 0);
        const rz = -(-KEY.z + 2 * d * Z) * -1; // reflect(-K,N).z = -K.z + 2 dot(K,N) N.z
        if (metal ? -KEY.z + 2 * d * Z > 0.9 : vv > 0.955) C = T(R, 4);
        if (X > 0.5 && Z < 0.62 && Y > -0.35 && vv <= 0.575) C = T(R, 5);
        if (kind > 0.9) C = T(R, 0);
        if (fl > 0.5 && fl < 1.5 && kind < 0.9) C = vv > 0.575 ? [1, 1, 1] : vv > 0.36 ? [0.95, 0.92, 0.82] : [0.62, 0.64, 0.74];
        col[i * 3] = C[0], col[i * 3 + 1] = C[1], col[i * 3 + 2] = C[2], (tag[i] = 1);
      });
    }
  });
  const px = new Uint8Array(N * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, a = tag[i], G = shadow[i] && !a ? 0.55 : 1; let o = [0.36 * G, 0.33 * G, 0.255 * G], me = a > 0.93 ? 1 : 0, n = 0, over = 0, same = 0; const s3 = [0, 0, 0];
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!(tag[j] > 0.93)) continue; n++; for (let c = 0; c < 3; c++) s3[c] += col[j * 3 + c]; if (me) { if (zb[i] - zb[j] > 0.075) over = 1; if (Math.hypot(col[j * 3] - col[i * 3], col[j * 3 + 1] - col[i * 3 + 1], col[j * 3 + 2] - col[i * 3 + 2]) < 0.02) same++; } }
    if (a > 0.7 && a < 0.9) o = [col[i * 3], col[i * 3 + 1], col[i * 3 + 2]];
    else { if (me && n < 2) me = 0; if (me) o = over ? [col[i * 3] * 0.36, col[i * 3 + 1] * 0.34, col[i * 3 + 2] * 0.42] : same < 1 && n > 3 ? s3.map((q) => q / n) : [col[i * 3], col[i * 3 + 1], col[i * 3 + 2]]; else if (n > 0) o = [s3[0] / n * 0.13 + 0.016, s3[1] / n * 0.13 + 0.012, s3[2] / n * 0.13 + 0.024]; }
    for (let c = 0; c < 3; c++) px[i * 3 + c] = Math.max(0, Math.min(255, Math.round(o[c] * 255)));
  }
  return { px, tris };
}
/** One picture of what stands first in `group`, at (x, y), turned by `yaw` for it. */
function shoot(s: any, group: THREE.Object3D, cam: THREE.PerspectiveCamera, x: number, y: number, yaw: number): { px: Uint8Array; tris: number } {
  const full = Math.round(s.tile * 20.4), wide = Math.round(full * 0.462), o = group.children[0], was = o.rotation.y, at = V(x, s.up, y);
  o.rotation.y = was + yaw;
  cam.position.set(x, 7.5, y + 16), cam.rotation.set((-4 * Math.PI) / 180, 0, 0);
  cam.clearViewOffset(), (cam.aspect = wide / full), cam.updateProjectionMatrix(), cam.updateMatrixWorld(true), cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  at.project(cam);
  cam.setViewOffset(wide, full, Math.round(((at.x + 1) / 2) * wide - s.w / 2), Math.round(((1 - at.y) / 2) * full - s.h / 2), s.w, s.h), cam.updateProjectionMatrix();
  const out = draw(s, group, cam);
  return (o.rotation.y = was), out;
}
function play(r: any, s: any, put: (i: number, px: Uint8Array, st: string) => void): void {
  if (r.hound) return playHound(r, (x, y, yaw, group) => { const cam = new THREE.PerspectiveCamera(60, 0.46, 1, 260); return shoot(s, group, cam, x, y, yaw); }, put);
  const heroes = new CrispHeroes(), fig: any = makeR1(r.weapon, r.cls, r.look ?? 0, r.dye ? { dye: r.dye, edge: 0, cut: 0 } : undefined);
  const h: any = Object.assign(newHero('studio', 0, 0), { weapon: r.weapon, look: r.look ?? 0, xbowEmpty: false });
  if (r.dye) h.clothLook = { dye: r.dye, edge: 0, cut: 0 };
  Object.assign(h, { fx: 0, fy: -1 }, r.h);
  const cam = new THREE.PerspectiveCamera(60, 0.46, 1, 260), u = fig.root.userData, T0 = 100;
  if (r.stowed) u.stowed = true;
  let act = 'idle', from = 0, walked = 0, x = 0, y = 0;
  const end = Math.max(...r.cells.map((c: any) => c.t));
  for (let n = 0; n <= Math.round(end * 60); n++) {
    const t = n / 60, beats = r.beats.filter((b: any) => b.t <= t + 1e-6), b = beats[beats.length - 1];
    for (const o of beats) if (Math.abs(o.t - t) < 1 / 120) { Object.assign(h, o.h); if (o.h.act) (act = o.h.act), (from = t); }
    h.act = act, (h.actT = t - from), (h.moving = !!b?.v);
    const v = b?.v ?? 0, a = Math.PI + (b?.way ?? 0);
    (x += (Math.sin(a) * v) / 60), (y += (Math.cos(a) * v) / 60), (walked += v / 60);
    Object.assign(h, { x, y });
    noteKneels(!h.raises ? [] : [h, { ...h, id: 'friend', x: x + h.raises[0], y: y + h.raises[1], out: true, riseBy: h.id, riseAt: T0 + 0.4 }] as any, T0 + t);
    poseHero(fig, h, T0 + t, walked), poseR1(fig, h, T0 + t, walked);
    if (r.stowed && act === 'idle') u.stowed = true;
    fig.root.position.set(x, fig.root.position.y, y);
    const mate: any = h.mate ? { ...h, id: 'friend', act: 'idle', x: x + h.mate[0], y: y + h.mate[1] } : null, hurt: any = h.lifts ? { ...h, id: 'friend', act: 'down', bleeding: true, raiser: h.id, pickT: h.lifts[2], x: x + h.lifts[0], y: y + h.lifts[1] } : null;
    heroes.begin([h, mate, hurt].filter(Boolean), T0 + t), heroes.hero(h, fig, x, 0, y, T0 + t, true), heroes.end();
    r.cells.forEach((c: any, i: number) => {
      if (Math.abs(c.t - t) > 1 / 120) return;
      const { px, tris } = shoot(s, heroes.group, cam, x, y, c.yaw);
      put(i, px, tris + 't');
    });
  }
}
const t0 = Date.now();
for (const name of argv.filter((a) => !a.startsWith('--'))) {
  const folk = name.startsWith('folk:') ? folkSheet(name.slice(5), opt, draw) : null, s = folk?.s ?? sheetOf(name, opt), cells: any[] = folk?.cells ?? [];
  if (!folk) for (const r of s.rows) { const base = cells.length; for (const c of r.cells) cells.push({ label: c.label }); play(r, s, (i, px, st) => { cells[base + i].px = Buffer.from(px).toString('base64'); if (!i) cells[base].label += '  ' + st; }); }
  fs.writeFileSync(CELLS, JSON.stringify({ w: s.w, h: s.h, zoom: s.zoom, cols: s.cols, cells }));
  const out = `${OUT}/${name.replace(/[^a-z0-9]+/gi, '-')}${opt.tag ? '-' + opt.tag : ''}.png`;
  fs.mkdirSync(OUT, { recursive: true });
  require('child_process').execFileSync('python3', [process.env.SOFT_DIR + '/compose.py', CELLS, out], { stdio: 'inherit' });
  console.log(out, Date.now() - t0 + 'ms');
}
