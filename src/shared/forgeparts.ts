/**
 * The parts of a piece at Halvard's anvil, by family (docs/design/forge-on-the-beat.md). Each family has
 * five parts, one of each kind in the same order (forgeladder.ts: draw, shape, edge, point, quench), so the
 * patterns and the judging are the same for all; what differs is the part's name and the picture
 * (client/forgeart.ts). Each part is one call and its answer; the point and the quench count double.
 */
import type { WeaponId } from './weapons.js';
import type { Kind } from './forgeladder.js';

export type { Kind } from './forgeladder.js';
export type FamilyId = 'blade' | 'head' | 'bow' | 'staff' | 'armour';
export type PartId =
  | 'draw' | 'shape' | 'edge' | 'point' | 'quench'
  | 'head' | 'eye' | 'flange' | 'crown'
  | 'plate' | 'nock' | 'arrows' | 'barb'
  | 'ferrule' | 'cage' | 'claws' | 'stone'
  | 'sheet' | 'dish' | 'rivets' | 'rim';

export interface Part {
  id: PartId;
  kind: Kind;
  /** How much its blows count toward the temper (the point and the quench double). */
  w: number;
  /** The quench: no taps in the call (the piece goes back in the fire), one blow as it fades to the colour. */
  quench?: boolean;
}

const five = (draw: PartId, shape: PartId, edge: PartId, point: PartId): readonly Part[] => [
  { id: draw, kind: 'draw', w: 1 },
  { id: shape, kind: 'shape', w: 1 },
  { id: edge, kind: 'edge', w: 1 },
  { id: point, kind: 'point', w: 2 },
  { id: 'quench', kind: 'quench', w: 2, quench: true },
];

/**
 * Blades: draw it out, shape the tang and shoulders, the edge, the point. Hafted heads: draw the head, punch
 * the eye for the haft, the flanges, the crown. Bows: draw the grip's plate, the nocks, the arrowheads, their
 * barbs. Staves and wands: draw the ferrule, bend the cage, its claws, set the stone. Armour: beat the plate
 * flat, dish it, the rivets, roll the rim.
 */
export const FAMILIES: Record<FamilyId, readonly Part[]> = {
  blade: five('draw', 'shape', 'edge', 'point'),
  head: five('head', 'eye', 'flange', 'crown'),
  bow: five('plate', 'nock', 'arrows', 'barb'),
  staff: five('ferrule', 'cage', 'claws', 'stone'),
  armour: five('sheet', 'dish', 'rivets', 'rim'),
};

const KIT_FAMILY: Record<WeaponId, FamilyId> = {
  sword: 'blade', greatsword: 'blade', daggers: 'blade', rapier: 'blade', poisoner: 'blade', spellblade: 'blade',
  spear: 'head', mace: 'head', flail: 'head',
  shortbow: 'bow', longbow: 'bow', crossbow: 'bow',
  staff: 'staff', wand: 'staff', censer: 'staff',
};

/** The kind of piece on the anvil: a weapon by its kit (the claws are `rapier`), anything worn is armour. */
export const familyOf = (kit?: WeaponId, slot?: string): FamilyId =>
  slot && slot !== 'weapon' ? 'armour' : (kit && KIT_FAMILY[kit]) || 'blade';
