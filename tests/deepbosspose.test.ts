import { describe, expect, it } from 'vitest';
import { deepFloor } from '../src/shared/deep';
import { TICK } from '../src/shared/tuning';
import { newRun, runRoom } from '../src/sim/run';
import { NO_INTENT, type Enemy } from '../src/sim/types';
import type { FoeFig } from '../src/client/three/goblins3d';
import { makeHaulier } from '../src/client/three/haulier3d';
import { poseHaulier } from '../src/client/three/haulierpose3d';
import { makeListener } from '../src/client/three/listener3d';
import { poseListener } from '../src/client/three/listenerpose3d';
import { makeLeechman } from '../src/client/three/leechman3d';
import { poseLeechman } from '../src/client/three/leechmanpose3d';

/** Each Deep boss's jointed figure posed every tick through two minutes of a real fight, its second phase and its death. */
const BOSSES: [string, number, (e: Enemy) => FoeFig, (f: FoeFig, e: Enemy, t: number, now: number, w: number) => boolean][] = [
  ['haulier', 5, makeHaulier, poseHaulier], ['listener', 10, makeListener, poseListener], ['leechman', 15, makeLeechman, poseLeechman],
];

describe("the Deep's bosses, jointed, pose through a fight without throwing", () => {
  for (const [who, floor, make, pose] of BOSSES) it(who, () => {
    const r = runRoom(newRun(deepFloor(floor, 77, 'x'))), b = r.enemies.find((e) => e.boss?.who === who)!;
    expect(b).toBeTruthy();
    r.join('me');
    Object.assign(r.heroes.find((x) => x.id === 'me')!, { x: b.x, y: b.y + 2, hp: 99999, maxHp: 99999 });
    const f = make(b), seen = new Set<string>();
    for (let i = 0; i < 120 / TICK; i++) {
      if (i === Math.floor(60 / TICK)) b.hp = Math.floor(b.maxHp * 0.4);
      r.setIntent('me', { ...NO_INTENT, attackSeq: Math.floor(i / 20) });
      r.step();
      seen.add(b.attack ? b.attack.kind : b.act);
      pose(f, b, r.time, i * TICK, i * 0.05);
    }
    (b.hp = 0), (b.act = 'dead');
    for (let i = 0; i < 60; i++) pose(f, b, r.time + i * TICK, 200 + i * TICK, 0);
    expect(seen.size).toBeGreaterThan(2);
  });
});
