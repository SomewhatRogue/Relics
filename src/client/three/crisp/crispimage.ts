/**
 * The image a Rogue leaves where he dashed from (sim/hero.ts `decoyUntil`; goblins go for it): himself, stopped in the stride he left in,
 * in three flat pale tones, stood quite still, and at the end of its time gone in steps, bitten away in lumps (paint.ts `uGone`).
 */
import type * as THREE from 'three';
import type { Hero } from '../../../sim/types';
import type { CrispBody } from './body';
import { light, newLit, type RoomLights } from './light';
import { FLASH } from './paint';
import { copyP, newPose, type KP } from './pose';

/** How big he stands (today's figure's size: rogue3d.ts); the last of its time it goes in (s), and in how many steps. */
const SIZE = 1.08, GOING = 0.6, STEPS = 4;

class CrispImage {
  readonly lit = newLit();
  readonly p = newPose();
  seen = false;
  /** Which dash it is of. */
  private of = NaN;
  private yaw = 0;
  constructor(readonly body: CrispBody, readonly sort: string) { body.wear.uFl.value = FLASH.image; }

  /** `as`: how he stood as he went (his pose, the way he faced), taken once a dash. */
  stand(h: Hero, x: number, up: number, y: number, now: number, left: number, as: { p: KP; yaw: number }): void {
    const b = this.body, fresh = h.decoyUntil !== this.of;
    if (fresh) (this.of = h.decoyUntil), copyP(this.p, as.p), (this.yaw = as.yaw), b.putBy();
    b.root.visible = true;
    b.stand(x, up, y, this.yaw, SIZE, 2);
    if (fresh) b.pose(this.p), b.blow(x, up, y, this.yaw, now, 0, 0, 0, 0, 0, true);
    b.wear.uGone.value = left >= GOING ? 0 : Math.ceil((1 - Math.max(0, left) / GOING) * STEPS) / (STEPS + 1);
  }
}

export class CrispImages {
  private all = new Map<string, CrispImage>();
  constructor(private readonly group: THREE.Group, private readonly make: (h: Hero) => CrispBody | undefined) {}
  put(h: Hero, sort: string, x: number, up: number, y: number, now: number, left: number, as: { p: KP; yaw: number }, lights: RoomLights | null): void {
    let i = this.all.get(h.id);
    if (i && i.sort !== sort) this.drop(h.id, i), (i = undefined);
    if (!i) {
      const body = this.make(h);
      if (!body) return;
      this.all.set(h.id, (i = new CrispImage(body, sort))), this.group.add(body.root);
    }
    i.seen = true;
    i.stand(h, x, up, y, now, left, as);
    if (lights) light(i.body.wear, i.lit, lights, x, up, y, 0.016);
  }
  /** Those not asked for this frame put out of sight (not taken apart: the next dash is seconds away), and gone with whose they are. */
  end(here: (id: string) => boolean): void {
    for (const [id, i] of this.all) {
      if (!here(id)) this.drop(id, i);
      else if (!i.seen) i.body.root.visible = false;
      i.seen = false;
    }
  }
  private drop(id: string, i: CrispImage): void { this.group.remove(i.body.root), i.body.dispose(), this.all.delete(id); }
}
