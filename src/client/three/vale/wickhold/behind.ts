/**
 * What the town's houses and its drops hide from the lens, told cheaply: a map of how high everything stands, half a tile at a time,
 * and a line walked over it. People wholly behind a house are not drawn that frame (a street behind a street is most of what a phone
 * was drawing), and a door's name and its step are not painted over the wall in front of them. Every height here is a little UNDER
 * what is drawn, so nothing goes that could be seen: raise a landmark and this still holds; make one lower and lower it here.
 */
import type * as THREE from 'three';
import type { GameMap } from '../../../../shared/arena';
import { groundLv } from '../../../../shared/heights';
import type { House } from '../../../../shared/vale/wickhold/houses';
import type { Thing } from '../../../../shared/vale/things';

/** A level's height in tiles (three/ground.ts LEDGE_H), the map's cell, and how far off anyone is drawn at all. */
const LEDGE_H = 0.75, C = 0.5, FAR = 38;
/** [eave, ridge, which way the ridge runs, how much of its depth from the front is open]. */
type Roof = [number, number, 'x' | 'z', number?];
const TOPS: Record<string, Roof> = {
  hall: [7, 12.6, 'x'], forge: [4.4, 10, 'x', 4], barracks: [6.6, 6.6, 'x'], bank: [5, 5, 'x'], infirmary: [6, 11, 'x'], lodge: [4.6, 10.6, 'z'], rat: [5, 5, 'x'],
  church: [18, 18, 'x'], tower: [16, 16, 'x'], keep: [13, 13, 'x'], granary: [4.4, 8.6, 'z'], chapel: [4, 4, 'x'], home: [4, 7.4, 'x'],
};
/** A thing's own box on the map and its roof, if it is one that hides what is behind it. */
function massOf(t: Thing): { x: number; y: number; w: number; h: number; roof: Roof } | null {
  const name = t.k.slice(5), more = t.more as { w: number; d: number } | undefined;
  if (name === 'house') {
    const o = t.more as unknown as House & { d: number }, w = o.turn ? o.d : o.w, h = o.turn ? o.w : o.d, end = !!o.gable !== (o.turn !== 0);
    return { x: t.x - w / 2, y: t.y - h / 2, w, h, roof: o.hurt ? [1.4, 1.4, 'x'] : [o.eave - 0.4, o.ridge - 0.6, end ? 'z' : 'x'] };
  }
  const roof = TOPS[name];
  return roof && more ? { x: t.x - more.w / 2, y: t.y - more.d, w: more.w, h: more.d, roof } : null;
}

let of: GameMap | null = null, cols = 0, rows = 0, top = new Float32Array(0);
function survey(map: GameMap): void {
  (of = map), (cols = Math.ceil(map.w / C)), (rows = Math.ceil(map.h / C)), (top = new Float32Array(cols * rows));
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) top[j * cols + i] = groundLv(map, (i + 0.5) * C, (j + 0.5) * C) * LEDGE_H - 0.3;
  for (const t of map.vale!.things) {
    const m = massOf(t);
    if (!m) continue;
    const [eave, ridge, along, open = 0] = m.roof, foot = groundLv(map, t.x, Math.min(map.h - 0.1, t.y + 0.3)) * LEDGE_H;
    for (let j = Math.ceil(m.y / C); (j + 1) * C <= m.y + m.h - open; j++) for (let i = Math.ceil(m.x / C); (i + 1) * C <= m.x + m.w; i++) {
      const u = along === 'x' ? Math.abs((j + 0.5) * C - m.y - m.h / 2) / (m.h / 2) : Math.abs((i + 0.5) * C - m.x - m.w / 2) / (m.w / 2), k = j * cols + i;
      if (i >= 0 && j >= 0 && i < cols && j < rows) top[k] = Math.max(top[k], foot + eave + (ridge - eave) * (1 - Math.min(1, u)));
    }
  }
}

const lens = { x: 0, y: 0, z: 0 };
/** Where the lens is for this frame. */
export function lookFrom(map: GameMap, at: { x: number; y: number; z: number }): void {
  if (of !== map) survey(map);
  (lens.x = at.x), (lens.y = at.y), (lens.z = at.z);
}
/** Whether something stands between the lens and a point `up` tiles over the sea, at (x, z) on the map. */
export function unseen(x: number, up: number, z: number): boolean {
  const dx = x - lens.x, dy = up - lens.y, dz = z - lens.z, n = Math.ceil(Math.hypot(dx, dz) / (C * 0.8));
  // (Not the last tile: a door's name hangs on the wall itself.)
  for (let s = 1; s < n - 2; s++) {
    const k = s / n, i = Math.floor((lens.x + dx * k) / C), j = Math.floor((lens.z + dz * k) / C);
    if (i >= 0 && j >= 0 && i < cols && j < rows && top[j * cols + i] > lens.y + dy * k) return true;
  }
  return false;
}
/** Whose shadow is not drawn just now, and what of them cast one: from here on a shadow is a pixel or two, and drawing it costs as much as drawing them. */
const PALE = 15, dim = new WeakMap<THREE.Object3D, THREE.Object3D[]>();
function shadowed(o: THREE.Object3D, near: boolean): void {
  const cast = dim.get(o);
  if (near && cast) for (const m of (dim.delete(o), cast)) m.castShadow = true;
  if (near || cast) return;
  const list: THREE.Object3D[] = [];
  o.traverse((m) => { if (m.castShadow) (m.castShadow = false), list.push(m); });
  dim.set(o, list);
}
/** People too far off to matter or wholly behind something, hidden for one frame's drawing (as lowcam3d.ts farHidden's: the caller shows them again). */
export function townHidden(groups: readonly THREE.Object3D[], hero: [number, number] | null): THREE.Object3D[] {
  const out: THREE.Object3D[] = [];
  if (hero) for (const g of groups) for (const o of g.children) {
    const { x, y, z } = o.position;
    if (!o.visible || (!x && !z)) continue;
    const far = Math.hypot(x - hero[0], z - hero[1]);
    shadowed(o, far < PALE);
    if (far > FAR || (far > 2 && unseen(x - 0.7, y + 2.8, z) && unseen(x + 0.7, y + 2.8, z))) (o.visible = false), out.push(o);
  }
  return out;
}
