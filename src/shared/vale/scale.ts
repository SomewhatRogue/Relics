/**
 * How big things are in the valley (docs/design/valley-look.md), in tiles. The hero stands 2.2: a person of 1.8 m, so a
 * tile is about 0.8 m. Everything is measured against that, never against the old maps, where a cottage's wall came to
 * a knight's eyes and a church was not twice his height. One table for what is drawn and what is walked into.
 */
export const PERSON = 2.2;
export const SIZE = {
  door: 2.75, eave: 3.7, ridge: 8.2, barnEave: 5.2, barnRidge: 12, tower: 26,
  oak: 17, ash: 14, thorn: 6.5, hedge: 2.1, bush: 1.7, stook: 2.1, stack: 6, crop: 1.5, grass: 0.42, tussock: 0.95, /** Long grass: where a crouched body is hidden (cover.ts). */ long: 1.4,
  wall: 1.5, fence: 1.55, cart: 2.3, well: 3.3, stone: 5.2, tent: 3.6,
} as const;
