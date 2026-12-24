/**
 * Wickhold's plain houses (docs/design/wickhold.md): forty odd, no door you can use, a front on their street or their yard. The
 * camera never turns, so a front faces south or a quarter turn toward its street, never north. Rows stand so that nobody ever
 * walks close behind one. How they look: client/three/vale/wickhold/house.ts. Pure.
 */
export type Wall = 'timber' | 'lime' | 'madder' | 'stone' | 'plank';
export type Roof = 'slate' | 'shingle' | 'thatch';
/** `turn`: 0 faces south, 1 east, -1 west. `gable`: its end to the street. `jut`: how far the upper floor leans out. `hurt`: burnt in the assault, open to the sky. */
export interface House { x: number; y: number; w: number; h: number; turn: 0 | 1 | -1; eave: number; ridge: number; wall: Wall; roof: Roof; gable?: boolean; jut?: number; seed: number; lit?: boolean; hurt?: boolean }

let n = 0;
/** x, y: its north west corner on the map; w, h: its footprint there. */
const h = (x: number, y: number, w: number, d: number, turn: House['turn'], eave: number, ridge: number, wall: Wall, roof: Roof, more: Partial<House> = {}): House => ({ x, y, w, h: d, turn, eave, ridge, wall, roof, seed: ++n, ...more });

export const HOUSES: House[] = [
  // The Kirk Steps, left hand, over the hall: two that lean out over the climb.
  h(28.4, 49.6, 6.2, 5.6, 1, 7, 12.4, 'lime', 'slate', { jut: 0.55, lit: true, gable: true }), h(28.2, 43, 6.4, 6.3, 1, 6.4, 12, 'madder', 'shingle', { jut: 0.5, gable: true, lit: true }),
  // The back rows behind Smiths' Lane, a roofscape from the square: the front row, then the one over it.
  h(3, 60, 6.2, 6.6, 0, 6.6, 12.2, 'timber', 'slate', { jut: 0.5 }), h(9.4, 60.2, 5.8, 6.4, 0, 7, 13, 'lime', 'shingle', { gable: true, jut: 0.5, lit: true }), h(15.4, 60, 6.6, 6.6, 0, 6.2, 11.4, 'madder', 'slate', {}),
  h(3, 52, 6, 6, 0, 6.2, 11.6, 'lime', 'thatch', {}), h(9.2, 52, 6.4, 6, 0, 6.8, 12.6, 'timber', 'slate', { gable: true, jut: 0.4 }), h(15.8, 52, 6, 6, 0, 6.4, 11.4, 'timber', 'shingle', { lit: true }), h(22, 52, 5.8, 6, 0, 6, 11.2, 'stone', 'slate', { gable: true }),
  // Down the west side of the churchyard, facing the graves.
  h(3, 43.6, 6.6, 6.6, 1, 6.2, 11.4, 'timber', 'thatch', { lit: true }), h(3, 37, 6.4, 6.4, 1, 6.6, 12.4, 'lime', 'slate', { gable: true, jut: 0.4 }), h(3, 30.6, 6.8, 6.2, 1, 6, 11, 'stone', 'slate', {}), h(3, 24, 6.4, 6.4, 1, 6.6, 12, 'madder', 'shingle', { gable: true, lit: true }),
  // Behind the churchyard, under the north wall; the two nearest the breach burnt out.
  h(12, 14.6, 6.8, 6, 0, 6.4, 11.8, 'timber', 'slate', { jut: 0.4, lit: true }), h(19, 14.6, 6, 6, 0, 6.8, 12.8, 'lime', 'shingle', { gable: true }), h(25.2, 14.6, 7, 6, 0, 6, 11, 'madder', 'thatch', {}), h(32.4, 14.8, 6.4, 5.8, 0, 6.6, 12, 'timber', 'slate', { gable: true, jut: 0.4 }),
  h(4, 6, 7, 6, 0, 6, 11.2, 'stone', 'slate', {}), h(13, 5, 6.6, 6, 0, 6.6, 12.2, 'lime', 'slate', { gable: true }), h(21.6, 5, 7, 6, 0, 6.2, 11.6, 'timber', 'shingle', {}), h(30.4, 5, 6.4, 6, 0, 6.4, 11.8, 'madder', 'slate', { gable: true, hurt: true }),
  // The Gate Road's left hand: one roofless, two that stood.
  h(43.4, 6.4, 6.4, 6, 1, 6, 11.4, 'timber', 'shingle', { hurt: true, gable: true }), h(43, 12.8, 6.8, 6, 1, 6.8, 12.6, 'lime', 'slate', { jut: 0.5, gable: true }), h(43.8, 19, 6, 4.6, 1, 6, 10.8, 'timber', 'thatch', { lit: true }),
  // Against the east wall behind the tower's green, and past the lodge.
  h(67.6, 14.8, 5.8, 6, -1, 5.8, 10.6, 'stone', 'slate', {}), h(70.4, 51.8, 3, 5.6, -1, 5.4, 9, 'plank', 'shingle', {}),
];

/** Rescue Row's eight homes, two rows of four, filled in turn from either row (one per two people home). */
export const HOME = { w: 3.85, d: 5.2 };
export const HOMES: { x: number; y: number }[] = [0, 1, 2, 3].flatMap((i) => [{ x: 58.1 + i * HOME.w, y: 75.4 }, { x: 58.1 + i * HOME.w, y: 96 }]);
