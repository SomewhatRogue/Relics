/**
 * Wickhold's own kinds of thing and how each is made (shared/vale/wickhold/ says what stands where): one maker a kind, each
 * landmark in a file of its own so it can be made splendid without touching another. A maker sets its own spot first:
 * `g.at(o.x, 0, o.y, o.t ?? 0)`, and is set on the ground after, but for those in AT_HEIGHT, which make themselves at the map's heights.
 */
import type { Thing } from '../../../../shared/vale/things';
import type { Geo } from '../geo';
import { well as wellOf } from '../build';
import { church } from './church';
import { boards, brink, hedge, parapet, scarp, stair, stairwall, yardwall } from './edges';
import { forge } from './forge';
import { gatehouse } from './gatehouse';
import { hall } from './hall';
import { home, house, plot } from './house';
import { bank, barracks } from './lane';
import { dais, plinth } from './lantern';
import { mark } from './marks';
import { masons, pond } from './pond';
import { chapel, fall, oldarch, oldwall } from './quarter';
import { breach, rampart } from './rampart';
import { rat } from './rat';
import * as S from './street';
import { infirmary, lodge } from './terrace';
import { granary, keep, magetower } from './towers';

export type Make = (g: Geo, o: Thing) => void;
/** What only the painted views show of the room's rounds: birds, a dog, smoke (three/extras3d.ts draws the living ones). */
const none: Make = () => {};
const own: Record<string, Make> = {
  // Landmarks.
  church, hall, forge, barracks, bank, infirmary, lodge, tower: magetower, keep, granary, rat, chapel, gatehouse, dais, plinth,
  // Plain houses, and the town's bones.
  house, home, plot, rampart, breach, scarp, parapet, stairwall, stair, yardwall, boards, hedge, brink, oldwall, oldarch, fall,
  // The streets.
  pond, masons, mark, well: (g, o) => wellOf(g, o), ...S, crows: none, dog: none, smoke: none, moths: none, stump: S.chopblock, deadtree: none,
};
export const TOWN_MAKERS: Record<string, Make> = Object.fromEntries(Object.entries(own).map(([k, f]) => [`wick.${k}`, f]));
export const AT_HEIGHT = new Set(['rampart', 'breach', 'scarp', 'parapet', 'stairwall', 'stair', 'yardwall', 'boards', 'hedge', 'brink'].map((k) => `wick.${k}`));
