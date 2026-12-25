import { describe, expect, it } from 'vitest';
import { SIDE, TALL, WIDE } from '../src/client/lowview';
import { Geo } from '../src/client/three/vale/geo';
import { willow } from '../src/client/three/vale/places/lowfurrowyard';
import { ash, oak, thorn } from '../src/client/three/vale/trees';
import { landJob } from '../src/shared/territory';
import { BEHIND, CROWN, crowds, offView } from '../src/shared/vale/crowns';
import { SETS as LOWFURROW } from '../src/shared/vale/places/lowfurrow';
import { OPEN, valleyPlan } from '../src/shared/vale/valley';
import type { Thing } from '../src/shared/vale/things';

const map = valleyPlan(landJob('valley', 3)).map, vale = map.vale!, BODY = 0.55;

describe('the roads of the valley', () => {
  it('are free to walk from end to end, down the middle and a tile either side', () => {
    const bad = new Set<string>();
    vale.roads.forEach(({ pts }, n) => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], L = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
        for (let t = 0; t <= L; t += 0.5) for (const o of [-1, 0, 1]) {
          const x = a.x + ((b.x - a.x) * t) / L + nx * o, y = a.y + ((b.y - a.y) * t) / L + ny * o;
          if (y > map.h) continue;
          for (const r of map.rounds) if (Math.abs(r.x - x) < 8 && Math.hypot(r.x - x, r.y - y) < r.r + BODY) bad.add(`road ${n} by ${r.x.toFixed(1)},${r.y.toFixed(1)}`);
        }
      }
    });
    expect([...bad]).toEqual([]);
  });
});

describe('trees never block the view', () => {
  const trees = [...vale.things, ...LOWFURROW.flat()].filter((o) => CROWN[o.k]);
  it('knows how far back the lens stands, on every shape of screen', () => {
    for (const s of [TALL, WIDE, SIDE]) for (const n of [s.low, s.high]) expect(n.behind).toBeLessThan(BEHIND);
  });
  it('knows how far a crown reaches: no more than one leaf in fifty past it', () => {
    for (const [k, grow] of [['oak', oak], ['ash', ash], ['thorn', thorn], ['lowfurrow.willow', willow]] as [Thing['k'], (g: Geo, o: Thing) => void][]) for (let seed = 1; seed <= 4; seed++) {
      const g = new Geo();
      grow(g, { k, x: 0, y: 0, seed });
      const p = g.build().getAttribute('position'), far = Array.from({ length: p.count }, (_, i) => Math.hypot(p.getX(i), p.getZ(i))).sort((a, b) => a - b);
      expect(far[Math.floor(far.length * 0.98)], `${k} ${seed}`).toBeLessThan(CROWN[k]!);
    }
  });
  it('has no crown over a road or a place where a fight is held, nor over where the lens stands for one', () => {
    expect(trees.length).toBeGreaterThan(1500);
    expect(trees.filter((o) => crowds(o, vale.roads, OPEN) > 0).map((o) => `${o.k} ${o.x.toFixed(1)},${o.y.toFixed(1)}`)).toEqual([]);
  });
  it('holds at the lens itself, for a hero anywhere across a road', () => {
    const near = new Map<number, Thing[]>();
    for (const o of trees) for (const d of [-1, 0, 1]) { const k = Math.floor(o.x / 16) + d; near.set(k, [...(near.get(k) ?? []), o]); }
    for (const { pts, half } of vale.roads) for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
      for (let t = 0; t <= n; t++) for (const side of [-half, 0, half]) {
        const x = a.x + ((b.x - a.x) * t) / n + side, y = a.y + ((b.y - a.y) * t) / n;
        for (const s of [TALL, WIDE, SIDE]) for (const o of near.get(Math.floor(x / 16)) ?? []) expect(Math.hypot(o.x - x, o.y - y - s.low.behind) - CROWN[o.k]! * (o.s ?? 1), `${o.k} ${o.x},${o.y} over the lens of ${x},${y}`).toBeGreaterThan(0);
      }
    }
  });
  it('counts the strip south of an east road, and lets a tree stand near the north of it', () => {
    const road = [{ half: 1, pts: [{ x: 0, y: 0 }, { x: 40, y: 0 }] }];
    expect(offView(road, [], 20, 10)).toBeLessThan(0);
    expect(offView(road, [], 20, -8)).toBeCloseTo(7);
    expect(offView([], [{ x: 0, y: 0, w: 10, h: 10 }], 5, 20)).toBe(0);
  });
});

describe('a tree keeps its shape however far off', () => {
  it('has the same outline and height at every fineness, for less and less', () => {
    for (const [k, grow] of [['oak', oak], ['ash', ash], ['thorn', thorn]] as [Thing['k'], (g: Geo, o: Thing, lod: number) => void][]) {
      const box = [1, 0.25, 0.12, 0.03].map((lod) => { const g = new Geo(); grow(g, { k, x: 0, y: 0, seed: 2 }, lod); const b = g.build(); b.computeBoundingBox(); return { n: g.count, x0: b.boundingBox!.min.x, x1: b.boundingBox!.max.x, y: b.boundingBox!.max.y }; });
      for (let i = 1; i < 4; i++) {
        expect(box[i].n).toBeLessThan(box[i - 1].n * 0.65);
        for (const q of ['x0', 'x1', 'y'] as const) expect(Math.abs(box[i][q] - box[0][q]), `${k} ${i} ${q}`).toBeLessThan(1.6);
      }
      expect(box[3].n).toBeLessThan(260);
    }
  });
});
