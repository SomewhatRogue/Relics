import { describe, expect, it } from 'vitest';
import { barnHunt } from '../src/shared/bossjobs';
import { TICK } from '../src/shared/tuning';
import { newRun, runRoom } from '../src/sim/run';
import { NO_INTENT } from '../src/sim/types';
import { makeKeeper } from '../src/client/three/doorkeep3d';
import { poseKeeper } from '../src/client/three/doorkeeppose3d';

describe('the jointed Doorkeepers pose through a fight without throwing', () => {
  it('runs', () => {
    const r = runRoom(newRun(barnHunt(1, true))), ks = r.enemies.filter((e) => e.boss);
    r.join('me');
    const me = r.heroes.find((x) => x.id === 'me')!;
    Object.assign(me, { x: ks[0].x, y: ks[0].y + 2, hp: 99999, maxHp: 99999 });
    const fs = ks.map((k) => makeKeeper(k)), seen = new Set<string>();
    for (let i = 0; i < 120 / TICK; i++) {
      if (i === Math.floor(50 / TICK)) for (const k of ks) k.hp = Math.floor(k.maxHp * 0.4);
      r.setIntent('me', { ...NO_INTENT, attackSeq: Math.floor(i / 20) });
      r.step();
      ks.forEach((k, j) => (seen.add(k.attack ? k.attack.kind : k.act), poseKeeper(fs[j], k, r.time, i * TICK, i * 0.05)));
    }
    for (const k of ks) (k.hp = 0), (k.act = 'dead');
    for (let i = 0; i < 60; i++) ks.forEach((k, j) => poseKeeper(fs[j], k, r.time + i * TICK, 200 + i * TICK, 0));
    expect(ks.length).toBe(2);
    expect(seen.size).toBeGreaterThan(2);
  });
});
