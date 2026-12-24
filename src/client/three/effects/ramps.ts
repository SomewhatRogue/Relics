/**
 * The effects' paint (docs/design/valley-effects.md): each element is a list of flat tones, the dark edge first and the
 * white hot heart last. Muted at the edges, so they sit in the valley; bright only in the middle, so they still burn.
 */
export type Tones = readonly number[];
export type El = 'fire' | 'frost' | 'storm';

export const FIRE: Tones = [0x4a130c, 0xa8330f, 0xe8761e, 0xf8c04a, 0xfff8e2];
/** A flame coming apart: its heart gone, then its yellow. */
export const FIRE_LOW: Tones = [0x3a100b, 0x8a270d, 0xd05a16, 0xf0a030];
export const FIRE_OUT: Tones = [0x2a0f0b, 0x6a1e0c, 0xb0420f];
/** Ice by how it faces the light, deep to glint (vale/geo.ts toneAt). */
export const ICE: Tones = [0x1a3049, 0x3c6c96, 0x78aecc, 0xbce0ec, 0xffffff];
export const FROST: Tones = [0x2c5478, 0x7fb2d0, 0xffffff];
export const STORM: Tones = [0x3a2a66, 0xf2c22e, 0xffffff];
/** Its thin branches. */
export const STORM_THIN: Tones = [0xe8b428, 0xffffff];
/** The same bolt a beat later, going. */
export const STORM_LOW: Tones = [0x3a2a66, 0xa07ad0];

/** An ember by its age. */
export const EMBER: Tones = [0xfff0b0, 0xf8a83a, 0xd8561a, 0x7a2410];
/** What is left on the ground: burnt earth, its ashy rim, rime and its bright cracks. */
export const SCORCH = 0x150e0b, CHAR = 0x2c1c13, RIME = 0x8fb2c2, RIME_HI = 0xd4e8ee, SHADE = 0x08070c;
export const SMOKE: Tones = [0x2b2624, 0x453d38];
export const DUST: Tones = [0x5a4a36, 0x94805e, 0xc4b189];

/** An arrow. Ours is pale ash with cream feathers and one red; theirs is black wood, soot and bile. */
export interface ArrowPaint { shaft: Tones; head: Tones; vane: Tones; cock: number; trail: Tones }
export const OURS: ArrowPaint = { shaft: [0x5e462c, 0xcaa874], head: [0x3c4250, 0x8a93a6, 0xf2f6fc], vane: [0xa89c84, 0xf0e8d2], cock: 0xb8332a, trail: [0x8f8a78, 0xd9cfae, 0xfffbec] };
export const THEIRS: ArrowPaint = { shaft: [0x140f0c, 0x3c2c1e], head: [0x241a16, 0x5c4a3e, 0x93806c], vane: [0x23261a, 0x4c5430], cock: 0x6a3a1c, trail: [0x1c1a14, 0x4a4c2c] };
