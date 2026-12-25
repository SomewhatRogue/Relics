/** What every painter of the effects is told of the frame being drawn (effects.ts is it). */
import type { ArenaRoom } from '../../../sim/room';
import type { Bits } from './bits';
import type { Kit } from './kit';
import type { Lodged } from './lodged';

/** Where a hero's hand, staff, wand or mace is in the world, and when it was last seen there. */
export interface Tip { id: string; x: number; y: number; z: number; seen: number }
export interface Frame {
  readonly k: Kit;
  readonly room: ArenaRoom;
  /** The view's clock (s), the drawing's (twelve a second), and the room's, smooth between its ticks. */
  readonly now: number;
  readonly step: number;
  readonly time: number;
  readonly frame: number;
  readonly bits: Bits;
  readonly lodged: Lodged;
  /** The floor's height at a spot, and whether it is water. */
  floor(x: number, z: number): number;
  wet(x: number, z: number): boolean;
  /** Where a body is drawn ('e:' and its id, or 'h:'), for its place in the room. */
  at(key: string, x: number, y: number): [number, number];
  tip(id: string): Tip | null;
}
