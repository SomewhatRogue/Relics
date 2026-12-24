/**
 * Wickhold's own kinds of thing and how each is made (shared/vale/wickhold/ says what stands where): one maker a kind, each
 * landmark in a file of its own so it can be made splendid without touching another. A maker sets its own spot first:
 * `g.at(o.x, 0, o.y, o.t ?? 0)`, and is set on the ground after, but for those in AT_HEIGHT, which make themselves at the map's heights.
 */
import type { Thing } from '../../../../shared/vale/things';
import type { Geo } from '../geo';
import { church } from './church';
import { boards, brink, hedge, parapet, scarp, stair, stairwall, yardwall } from './edges';
import { gatehouse } from './gatehouse';
import { home, house, plot } from './house';
import { breach, rampart } from './rampart';

export type Make = (g: Geo, o: Thing) => void;
const own: Record<string, Make> = { church, gatehouse, house, home, plot, rampart, breach, scarp, parapet, stairwall, stair, yardwall, boards, hedge, brink };
export const TOWN_MAKERS: Record<string, Make> = Object.fromEntries(Object.entries(own).map(([k, f]) => [`wick.${k}`, f]));
export const AT_HEIGHT = new Set(['rampart', 'breach', 'scarp', 'parapet', 'stairwall', 'stair', 'yardwall', 'boards', 'hedge', 'brink'].map((k) => `wick.${k}`));
