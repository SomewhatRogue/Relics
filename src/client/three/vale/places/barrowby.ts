/** How Barrowby looks (shared/vale/places/barrowby.ts says what is there): its makers by kind, and its sets of small things, each drawn as one. */
import { SETS } from '../../../../shared/vale/places/barrowby';
import type { Thing } from '../../../../shared/vale/things';
import type { Ground } from '../../ground';
import * as B from '../build';
import type { Geo } from '../geo';
import { hedge } from '../trees';
import * as bits from './barrowbybits';
import { bell, church, rope } from './barrowbychurch';
import * as houses from './barrowbyhouses';
import { pond } from './barrowbypond';

type Make = (g: Geo, o: Thing) => void;
const named = (m: Record<string, Make>) => Object.fromEntries(Object.entries(m).map(([k, f]) => [`barrowby.${k}`, f]));
const OWN: Record<string, Make> = { ...named({ ...houses }), ...named({ ...bits }), ...named({ church, bell, rope, pond }) };
/** The valley's own things that stand in a set. */
const COMMON: Record<string, Make> = { hedge, wall: B.wall, fence: B.fence, cart: B.cart, stook: B.stook, post: B.post };

export const BARROWBY: Record<string, Make> = { ...OWN, 'barrowby.set': (g, o) => SETS[o.seed!].forEach((q) => (OWN[q.k] ?? COMMON[q.k])(g, q)) };
/** The thread of light at the alehouse's upper shutter and its cellar door. */
export const BARROWBY_GLOW: Record<string, (o: Thing, at: number) => { light?: Ground['lights'][number] }> = {
  'barrowby.ale': (o, at) => ({ light: { x: o.x + 1.6, y: at + 1.2, z: o.y + 5.2, r: 3.4, i: 0.4, c: [1, 0.72, 0.42], f: 5 } }),
};
