/**
 * Bait in the wild (shared/bait.ts; docs/design/pastimes-redesign.md, Kyle 2026-11-29: "different bait matters, found
 * as materials in the wilderness"): when a roaming land's room is made (sim/landroom.ts), a few worms in its turned earth and
 * mud, grubs at the foot of a tree or two, minnows in its shallows, each where the ground itself says and on open
 * ground, from a stream of the seed alone so no other roll of the room moves. Picked up by walking over them, as hide
 * and silk are (sim/pickups.ts): everyone in the party gets one.
 */
import { inShallows, solid, type GameMap, type SoilMat } from '../shared/arena';
import { Rng } from '../shared/rng';
import type { MatId } from '../shared/materials';
import { pid, type Pickup } from './pickups';

const SALT = 0x5b1e7, LIFE = 86400;
const EARTH = new Set<SoilMat>(['earth', 'mud', 'wet', 'furrow']);

/** Open ground: nothing solid, nothing round standing there. */
const open = (m: GameMap, x: number, y: number) =>
  x > 1 && y > 1 && x < m.w - 1 && y < m.h - 1 && !m.blocks.some((b) => solid(b) && x > b.x - 0.4 && x < b.x + b.w + 0.4 && y > b.y - 0.4 && y < b.y + b.h + 0.4) && !m.rounds.some((r) => Math.hypot(r.x - x, r.y - y) < r.r + 0.5);

export function layBait(room: { map: GameMap; pickups: Pickup[]; roam?: boolean }, seed: number): void {
  // (Out on the roaming lands only, as every material is: docs/design/materials.md.)
  if (!room.roam) return;
  const m = room.map, rng = new Rng((seed * 104729 + SALT) >>> 0), put = (x: number, y: number, mat: MatId) => room.pickups.push({ id: pid(room.pickups), x, y, life: LIFE, mat });
  // Worms: in the turned earth and the mud (the soil's own patches, or the whole floor where it's earth).
  const earth = (m.soil ?? []).filter((s) => EARTH.has(s.mat) && !s.line && s.w * s.h > 4);
  const floorEarth = m.theme?.floor === 'dirt' || m.theme?.floor === 'mud';
  for (let n = 0, tries = 0; n < 2 && tries < 30; tries++) {
    const s = earth.length ? earth[rng.int(earth.length)] : floorEarth ? { x: 0, y: 0, w: m.w, h: m.h } : null;
    if (!s) break;
    const x = s.x + rng.next() * s.w, y = s.y + rng.next() * s.h;
    if (open(m, x, y) && !inShallows(x, y)) (put(x, y, 'worms'), n++);
  }
  // Grubs: at the foot of a tree or two (in the rotten wood about the roots).
  const trees = m.rounds.filter((r) => r.kind === 'tree' || r.kind === 'deadtree' || r.kind === 'stump');
  for (let n = 0, tries = 0; n < 2 && trees.length && tries < 12; tries++) {
    const t = trees[rng.int(trees.length)], a = rng.next() * Math.PI * 2, x = t.x + Math.cos(a) * (t.r + 0.7), y = t.y + Math.abs(Math.sin(a)) * (t.r + 0.7);
    if (open(m, x, y)) (put(x, y, 'grubs'), n++);
  }
  // Minnows: in the shallows, where there are any.
  for (let n = 0, tries = 0; n < 2 && tries < 60; tries++) {
    const x = 1 + rng.next() * (m.w - 2), y = 1 + rng.next() * (m.h - 2);
    if (inShallows(x, y) && open(m, x, y)) (put(x, y, 'minnows'), n++);
  }
}
