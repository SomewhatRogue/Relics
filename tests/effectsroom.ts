/** A room to draw effects in, for the tests of them: a page of paper, a phone's lens, and what was drawn read back. Import it first. */
import { vi } from 'vitest';
vi.hoisted(() => {
  const ctx: object = new Proxy({}, { get: (_t, k) => (k === 'getImageData' || k === 'createImageData' ? (...a: number[]) => ({ data: new Uint8ClampedArray(a[a.length - 2] * a[a.length - 1] * 4) }) : () => ctx), set: () => true });
  Object.assign(globalThis, { location: { search: '' }, document: { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => ctx }), addEventListener: () => {} } });
});
import * as THREE from 'three';
import type { Effects } from '../src/client/three/effects/effects';
import { news } from '../src/client/three/effects/news';
import type { ArenaRoom } from '../src/sim/room';
import type { Bolt } from '../src/sim/types';

export const cam = () => { const c = new THREE.PerspectiveCamera(64, 0.46, 1, 260); c.position.set(36, 5.7, 81), c.updateMatrixWorld(); return c; };
export const lights = () => ({ group: new THREE.Group(), amb: new THREE.AmbientLight(0xffffff, 2), sky: new THREE.DirectionalLight(0xffffff, 2) });
export type Any = Record<string, unknown>;
export const bolt = (o: Any): Bolt => ({ id: 1, owner: 'me', kind: 'knife', x: 36, y: 64, dx: 0, dy: -1, speed: 24, range: 10, travelled: 3.5, burst: 0, el: '', traits: [], hit: [], state: 'fly', sx: 36, sy: 68, tx: 36, ty: 63, t: 0, flight: 0, ...o }) as unknown as Bolt;
export const foe = (o: Any = {}) => ({ id: 7, kind: 'scrapper', x: 36, y: 62, fx: 0, fy: 1, radius: 0.3, act: 'idle', actT: 0, attack: null, snareUntil: 0, ...o });
export const room = (o: Any = {}) => ({ time: 5, map: { w: 80, h: 80 }, heroes: [{ id: 'me', x: 36, y: 68, fx: 0, fy: -1, act: 'idle' }], enemies: [], bolts: [], javelins: [], zones: [], smokes: [], slicks: [], ...o }) as unknown as ArenaRoom;
export const frame = (e: Effects, r: ArenaRoom, now: number): [number, number] => {
  e.begin(r, now, cam(), 980, lights(), { x: 36, z: 68 });
  for (const b of r.bolts) e.bolt(b, 0);
  for (const j of r.javelins) e.javelin(j);
  e.streams((_k, x, y) => [x, y]), e.finish();
  return [e.solid.n, e.ground.n];
};
/** Every corner drawn standing or flying, x y z over and over. */
export const corners = (e: Effects) => (e.solid as unknown as { pos: Float32Array }).pos.subarray(0, e.solid.n * 9);
export const low = (e: Effects) => { let y = 99; const p = corners(e); for (let i = 1; i < p.length; i += 3) y = Math.min(y, p[i]); return y; };
export const middle = (e: Effects) => { let x = 0, z = 0; const p = corners(e), n = p.length / 3; for (let i = 0; i < p.length; i += 3) (x += p[i] / n), (z += p[i + 2] / n); return [x, z]; };
export const kinds = () => news.strikes.filter((s) => s.live).map((s) => s.kind);
export const clear = () => { news.drawn = -1e9, (news.strikes.length = 0), news.boards.fill(99); };
