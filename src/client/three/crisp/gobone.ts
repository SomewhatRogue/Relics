/** One goblin drawn crisp: its body and all that is remembered of it from frame to frame (crispgobs.ts keeps them; crispdead.ts, once it is dead). */
import type { FoeFig } from '../goblins3d';
import type { Fallen } from './crispfallen';
import { CrispGoblin } from './crispgobbody';
import { Walker } from './gait';
import type { GobSort } from './gobarms';
import { WAYS, type Ways } from './gobways';
import { newLit } from './light';
import { Shown, newPose } from './pose';

/** Its size against today's figure's, so the two stand as tall. */
export const GROW = 1.45 / 1.35;

export class CrispGob {
  readonly body: CrispGoblin;
  readonly ways: Ways;
  readonly walk: Walker;
  constructor(readonly sort: GobSort, readonly marks: string) {
    this.body = new CrispGoblin(sort, marks), this.ways = WAYS[sort], this.walk = new Walker(...this.ways.gait);
  }
  readonly rig = newPose();
  readonly own = newPose();
  readonly final = newPose();
  readonly shown = new Shown();
  readonly lit = newLit();
  /** Today's figure, which poses it alive; none for one first seen dead. */
  f: FoeFig | null = null;
  /** How it died, once it has. */
  fall: Fallen | null = null;
  seen = 0;
  t = NaN;
  scr = 0;
  turning = 0;
  yaw = 0;
  scale = 0;
  /** Which way an archer's bow is tipped (1 to its left). */
  tip = 1;
  /** The last blow's time in, to tell a new blow from the same; laid out flat last frame. */
  at = 0;
  flat = false;
}
