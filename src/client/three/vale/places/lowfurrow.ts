/** Lowfurrow's own kinds of thing and how each is made (shared/vale/places/lowfurrow.ts says where they stand), and the fire behind the barn's carts. */
import { SETS } from '../../../../shared/vale/places/lowfurrow';
import type { Thing } from '../../../../shared/vale/things';
import type { Ground } from '../../ground';
import { cart, fence, stack, wall } from '../build';
import type { Geo } from '../geo';
import { hedge } from '../trees';
import { barn } from './lowfurrowbarn';
import { block, leaf, wagon } from './lowfurrowcarts';
import { hacked, rye, spill, stooks } from './lowfurrowcorn';
import { coil, line, noon, scare, trail } from './lowfurrowtrail';
import { cote, floor, gate, granary, hut, pool, willow } from './lowfurrowyard';

type Make = (g: Geo, o: Thing) => void;
const own: Record<string, Make> = Object.fromEntries(Object.entries({ barn, block, leaf, wagon, rye, stooks, hacked, spill, line, trail, coil, noon, granary, cote, floor, pool, willow, hut, gate, scare }).map(([k, f]) => [`lowfurrow.${k}`, f as Make]));
/** Several things in one drawing (shared SETS). */
const set: Make = (g, o) => { for (const m of SETS[o.seed!]) (own[m.k] ?? { cart, fence, stack, wall, hedge }[m.k as 'cart'])(g, m); };
export const lowfurrowMakers: Record<string, Make> = { ...own, 'lowfurrow.set': set };
/** What burns inside, seen between the carts and on the ground before them. */
export const lowfurrowGlows: Record<string, (o: Thing, at: number) => { lamp?: Ground['lamps'][number] }> = {
  'lowfurrow.barn': (o, at) => ({ lamp: { x: o.x, y: o.y, always: true, fires: [[o.x - 0.7, at + 0.3, o.y - 0.6, 1.9]], light: { x: o.x - 0.3, y: at + 2.2, z: o.y + 1.2, r: 11, i: 1.5, c: [1, 0.55, 0.26], f: 11 } } }),
};
