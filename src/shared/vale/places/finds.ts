/**
 * Small things between the places, one to each stretch of road that had nothing ahead on it (docs/design/valley-map.md, "Between
 * them"). Nobody is at either. On the west road a family's wagon that broke: what they took off it to go on lighter, a bed made
 * up in the grass for somebody, and further on where they put them. On the east road the beacon nobody stayed to light.
 * How they look: client/three/vale/places/finds.ts. Pure.
 */
import type { Round } from '../../arena.js';
import type { Place } from '../place.js';
import { run, type Thing, type ThingKind } from '../things.js';

const k = (n: string) => `finds.${n}` as ThingKind;
/** The wagon's own spots, from its middle: the bed, the grave, the chest left by the road. */
export const WAGON = { x: 187, y: 712.6, bed: { x: -5.8, y: 3.6 }, grave: { x: -14, y: 5.2 }, chest: { x: 12.6, y: 10.6 } };
/** The beacon's: its keeper's shelter, the bundles of wood he dropped. */
export const BEACON = { x: 317, y: 713, hut: { x: 6.4, y: 1.6 }, dropped: [[-2.6, 6.8, 0.5], [-4.8, 12.6, -0.3], [3.4, 11.4, 1.1]] as const };
/** (A far end, so each lies along the ground rather than standing level on it.) */
const lies = (n: string, o: { x: number; y: number }): Thing => ({ k: k(n), x: o.x, y: o.y, x2: o.x + 1, y2: o.y + 1 });

export const FINDS: Place = {
  name: 'Along the roads', own: [{ x: 168, y: 703, w: 36, h: 25 }, { x: 306, y: 703, w: 23, h: 29 }],
  things: [
    lies('wagon', WAGON), lies('beacon', BEACON),
    { k: 'thorn', x: 178.2, y: 708.6, s: 0.95, seed: 2 },
    ...([[191.6, 709.4, 0.9], [171, 713.6, 0.8], [201.6, 721, 0.7], [183.6, 708, 0.7], [313.4, 710.4, 0.8], [325, 712.6, 0.9], [309.6, 722, 0.7]] as const).map(([x, y, s], i): Thing => ({ k: 'bush', x, y, s, seed: i + 1 })),
  ],
  // (Turned earth where they dug, and trodden ground where he stood his watches.)
  fields: [{ x: 171.4, y: 716.4, w: 3.4, h: 2.6, mat: 'mud' }, { x: 313.6, y: 711.8, w: 6.4, h: 4.6, mat: 'mud' }, { x: 321.6, y: 715.2, w: 3.8, h: 2.2, mat: 'mud' }],
  solid: {
    [k('wagon')]: (out: Round[], o) => {
      const { bed: b, grave: q, chest: c } = WAGON;
      run(out, o.x - 2.6, o.y, o.x + 2.6, o.y, 1.1), run(out, o.x + b.x - 1, o.y + b.y, o.x + b.x + 1, o.y + b.y, 0.7);
      out.push({ kind: 'rock', x: o.x + q.x - 1.3, y: o.y + q.y, r: 0.5 }), run(out, o.x + c.x - 0.4, o.y + c.y, o.x + c.x + 0.4, o.y + c.y, 0.5);
    },
    [k('beacon')]: (out: Round[], o) => {
      const h = BEACON.hut;
      out.push({ kind: 'rock', x: o.x, y: o.y, r: 1.5 }), run(out, o.x + h.x - 1.1, o.y + h.y - 0.6, o.x + h.x + 1.1, o.y + h.y - 0.6, 1.3);
    },
  },
};
