/**
 * The other dogs as jointed hounds (hound3dr1.ts), where the 2.5D figures are jointed: Maeve's own by the lodge's
 * fire (idlehound.ts `lodgeHoundAt`, petted and all), her hound running in with a new Ranger's note (runnerecho.ts),
 * and Tollan's farm dog on its posts (farmdog.ts). The same places and moods the cards used (cards3d.ts draws none of
 * them now). Drawing only.
 */
import type { Hero, Hound } from '../../sim/types';
import type { GameMap } from '../../shared/arena';
import { levelAt } from '../../shared/arena';
import { bodyLv } from '../../shared/heights';
import type { Mood } from '../hound';
import type { HoundLook } from '../../shared/houndlook';
import { lodgeHoundAt } from '../idlehound';
import { LODGE_HOUND, MAEVE_HOUND, isLodgeMap } from '../petting';
import { runnerHounds } from '../runnerecho';
import { dogDraw, farmDog } from '../farmdog';
import { LEDGE_H } from './ground';
import { Pool } from './pool3d';
import { makeHoundR1 } from './hound3dr1';
import { poseHoundR1 } from './houndpose3dr1';
import { houndKey } from './houndr1';
import type { CrispHeroes } from './crisp/crispheroes';
import type { Figure } from './rig';
import type * as THREE from 'three';

export class TownHounds {
  private pool: Pool<Figure>;
  private walked = new Map<string, [number, number, number]>();

  constructor(group: THREE.Group) {
    this.pool = new Pool<Figure>(group);
  }

  private stride(key: string, x: number, y: number): number {
    const w = this.walked.get(key);
    if (!w) return this.walked.set(key, [x, y, 0]), 0;
    w[2] += Math.min(1, Math.hypot(x - w[0], y - w[1]));
    (w[0] = x), (w[1] = y);
    return w[2];
  }

  private crisp: CrispHeroes | null = null;
  private dog(key: string, look: HoundLook, d: Hound, x: number, y: number, lift: number, now: number, mood?: Mood): void {
    if (this.crisp) return this.crisp.hounds.put('t' + key, look, { x, y, d, mood, seed: 7, own: d }, now, lift);
    const g = this.pool.get(key, houndKey(look), () => makeHoundR1(look));
    poseHoundR1(g, d, this.stride(key, x, y), now, { mood });
    g.root.position.set(x, g.root.position.y + lift, y);
  }

  update(crisp: CrispHeroes | null, map: GameMap, heroes: Hero[], named: boolean, now: number): void {
    this.crisp = crisp;
    this.pool.begin();
    const lv = (x: number, y: number) => bodyLv(map, x, y, levelAt(map, x, y)) * LEDGE_H;
    runnerHounds().forEach((rh, i) => this.dog('run' + i, MAEVE_HOUND, rh.d, rh.x, rh.y, lv(rh.x, rh.y), now, rh.moving ? { moving: true, gait: 'run' } : { sit: true, wag: true }));
    const fd = farmDog(map, heroes, named, now);
    if (fd) {
      const o = dogDraw(fd);
      this.dog('farm', o.look, { ...fd.d, fy: 0 }, fd.x, fd.y, lv(fd.x, fd.y) + fd.up, now, o.mood as Mood);
    }
    if (isLodgeMap(map)) {
      const a = lodgeHoundAt(heroes, now);
      this.dog('lodge', MAEVE_HOUND, { ...LODGE_HOUND, fx: a.fx, fy: 0, down: a.down, moving: !!a.mood.moving }, a.x, a.y, 0, now, a.mood);
    }
    this.pool.end();
  }
}
