/**
 * A find on the land on screen (sim/finds.ts; shared/finds.ts): its line said over it when a hero first comes near,
 * the carter's thanks (and his word about another find), the camp waking, what the tower shows. No card, no pause.
 */
import { DIRS, FINDW } from '../shared/findwords';
import type { FindKind } from '../shared/finds';
import type { FightEvent } from '../sim/types';
import type { Fx } from './fx';
import { sfx } from './sfx';

export function findFx(fx: Fx, ev: FightEvent, x: number, y: number): boolean {
  if (ev.k !== 'find') return false;
  const dir = ev.dir !== undefined ? DIRS[ev.dir] : '';
  if (ev.what === 'near') fx.say(x, y - 58, FINDW.near[ev.id as FindKind] ?? '', '#e8e4ee', 4);
  else if (ev.what === 'saved') {
    fx.say(x, y - 58, FINDW.saved + (ev.tip ? ' ' + FINDW.tip[ev.tip as keyof typeof FINDW.tip](dir) : ''), '#ffd27a', 5.5);
    sfx.coal();
  } else if (ev.what === 'robbed') fx.say(x, y - 58, FINDW.robbed, '#ff9a7a', 3.5);
  else fx.say(x, y - 58, ev.to ? FINDW.seen(ev.to, dir) : FINDW.seenNone, '#ffd27a', 5.5);
  return true;
}
