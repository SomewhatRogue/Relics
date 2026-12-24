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

/** Things thrown, five tones by how a facet faces the light (vale/geo.ts toneAt). */
export const BLADE: Tones = [0x3a4250, 0x6f7a8c, 0xa9b4c4, 0xe2e8f0, 0xffffff];
export const GRIP: Tones = [0x1e130d, 0x3a2417, 0x5e3b24, 0x85583a, 0xa87a55];
export const ASH: Tones = [0x4a3420, 0x7a5a38, 0xab8658, 0xd2b07c, 0xeed9ac];
export const BRASS: Tones = [0x4e3310, 0x8a5e1e, 0xc08c34, 0xe6bd5e, 0xfff0b4];
export const CLAY: Tones = [0x33190f, 0x66341f, 0x96532f, 0xbd7a4a, 0xdca878];
export const ROCK: Tones = [0x2c2b31, 0x504e57, 0x7b7882, 0xa9a5ab, 0xd6d2d2];
export const LODE: Tones = [0x17131f, 0x2f2742, 0x51456d, 0x84769f, 0xc4b8dc];
export const GALL: Tones = [0x1f2410, 0x3d471d, 0x64712c, 0x929f46, 0xc6cd78];
export const FOUL: Tones = [0x14100c, 0x2c2218, 0x4a3a28, 0x6d583c, 0x94805c];
/** A net's cord, ours and theirs, and the lead round its rim. */
export const CORD: Tones = [0x6b5636, 0xb09868, 0xe4d2a0], ROPE: Tones = [0x2c2618, 0x5c5030, 0x8c7c4c], LEAD: Tones = [0x24242a, 0x43444d, 0x6b6d78, 0x9a9da8, 0xcfd2da];
/** The Cleric's light, its deep edge to its white heart; the same going; and its motes. */
export const HOLY: Tones = [0xa86a1c, 0xeab43e, 0xffe58e, 0xfffef4], HOLY_LOW: Tones = [0x8a5a20, 0xd09a3a, 0xf4d078];
/** Smoke clouds: a bomb's, a vanish's, steam. */
export const FUG: Tones = [0x3a383d, 0x625e64, 0x938e92], SHROUD: Tones = [0x1c1924, 0x322c3e, 0x4e4560], STEAM: Tones = [0x8fa4ae, 0xc6d4da, 0xf4f9fa];
export const VENOM: Tones = [0x27400f, 0x5f9020, 0xb4e84c];
/** What a thing leaves behind it in the air. Ours pale, by what it is; theirs is soot. */
export const PALE: Tones = [0x7c828c, 0xc4cad2, 0xffffff], GOLD: Tones = [0xb07a24, 0xf0c456, 0xfffbe6];
/** Earth thrown up, and spray. */
export const EARTH: Tones = [0x2a2018, 0x4c3a28, 0x77603f, 0xa08860, 0xc6b088], SPRAY: Tones = [0x5f8a94, 0xa8ccd2, 0xf2fafa], CHIP: Tones = [0x57545c, 0x8f8b92, 0xd4cfcf];
