/**
 * A place in the valley (Barrowby, the burnt mill): one file each in places/, listed in places/index.ts, so many can be built
 * at once without touching each other. valley.ts lays them over the bones of the land: nothing wild grows on a place's own
 * ground (`own`). Spots are the whole valley's (512 by 768, north is y 0). A place's own kinds of thing are named after it
 * ('barrowby.church'): what you walk into is `solid` here, how it looks is in client/three/vale/places/. Pure.
 */
import type { Round } from '../arena.js';
import type { Role } from '../encounters.js';
import type { Foe } from '../terrain.js';
import type { Relief } from './relief.js';
import type { Field, Thing, Vale } from './things.js';

export interface Place {
  name: string;
  /** Its ground: no wood, bush or rock is grown here but what it lays itself. */
  own: { x: number; y: number; w: number; h: number }[];
  things: Thing[];
  /** Open ground, where a fight is held: no tree's crown over it, or over where the lens stands for it (crowns.ts). */
  open?: { x: number; y: number; w: number; h: number }[];
  roads?: Vale['roads'];
  fields?: Field[];
  hills?: Relief['hills'];
  /** Levelled ground, under buildings. */
  flats?: Relief['flats'];
  /** Its goblins: where, which, and how far spread. */
  packs?: { x: number; y: number; who: Role[]; spread?: number; /** What they are at when you come (terrain.ts Foe): a task, feeding, lying in wait. */ more?: Partial<Foe>; /** They lie asleep here. */ asleep?: boolean }[];
  /** What you walk into, for its own kinds of thing. A kind left out is walked through. */
  solid?: Record<string, (out: Round[], o: Thing) => void>;
}
