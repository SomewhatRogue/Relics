/**
 * Which street a map is, for the town's room (townpresence.ts says it, townfolk.ts `here` asks for it): the map's name, but the town
 * remade for the low camera is told apart from today's. Both are WICKHOLD, laid out differently, so a friend in one drawn in
 * the other would stand in walls. The rooms behind the doors are the same in both, and shared by everyone.
 */
import type { GameMap } from '../shared/arena';

export const placeName = (m: Pick<GameMap, 'name' | 'vale'>): string => (m.vale?.town ? m.name + ' LOW' : m.name);
