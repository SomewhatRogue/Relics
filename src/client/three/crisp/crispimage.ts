/**
 * The image a Rogue leaves where he dashed from (sim/hero.ts `decoyUntil`; goblins go for it): himself, stopped in the stride he left in,
 * in three flat pale tones, stood quite still, and at the end of its time gone in steps, bitten away in lumps (paint.ts `uGone`).
 */
import type { Hero } from '../../../sim/types';
import type { CrispBody } from './body';
import { newLit } from './light';
import { FLASH } from './paint';
import { copyP, newPose, type KP } from './pose';

/** How big he stands (today's figure's size: rogue3d.ts); the last of its time it goes in (s), and in how many steps. */
const SIZE = 1.08, GOING = 0.6, STEPS = 4;

export class CrispImage {
  readonly lit = newLit();
  readonly p = newPose();
  seen = 0;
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
