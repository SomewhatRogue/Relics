/** Lowfurrow's own kinds of thing and how each is made (shared/vale/places/lowfurrow.ts says where they stand), and the fire behind the barn's carts. */
import type { Thing } from '../../../../shared/vale/things';
import type { Ground } from '../../ground';
import type { Geo } from '../geo';
import { barn } from './lowfurrowbarn';
import { block, leaf, wagon } from './lowfurrowcarts';
import { hacked, rye, spill, stooks } from './lowfurrowcorn';
import { coil, line, noon, trail } from './lowfurrowtrail';
import { cote, floor, gate, granary, hut, pool, willow } from './lowfurrowyard';

export const lowfurrowMakers: Record<string, (g: Geo, o: Thing) => void> = Object.fromEntries(
  Object.entries({ barn, block, leaf, wagon, rye, stooks, hacked, spill, line, trail, coil, noon, granary, cote, floor, pool, willow, hut, gate }).map(([k, f]) => [`lowfurrow.${k}`, f]),
);
/** What burns inside, seen between the carts and on the ground before them. */
export const lowfurrowGlows: Record<string, (o: Thing, at: number) => { lamp?: Ground['lamps'][number] }> = {
  'lowfurrow.barn': (o, at) => ({ lamp: { x: o.x, y: o.y, always: true, fires: [[o.x - 0.7, at + 0.3, o.y - 0.6, 1.9]], light: { x: o.x - 0.3, y: at + 2.2, z: o.y + 1.2, r: 11, i: 1.5, c: [1, 0.55, 0.26], f: 11 } } }),
};
