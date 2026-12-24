/**
 * The crisp Cleric's paints: his first look by hand (an undyed white vestment over mail, a saffron stole, old gold), the friar and
 * the red tabard after looks3d.ts, and the tailor's dyes on the vestment, each a list in the same order.
 */
import type { ClothLook } from '../../../shared/clothlook';
import { DYE } from '../../clothlife';
import { BLACK, BLADE, GOLD, IRON, LEATHER, TRIM, type Ramp } from './paint';
import { dyed } from './rangerpaint';

/** The vestment, and the darker cloth under it and at its hem. */
const VEST: Ramp = { t: [0x3b3429, 0x6a5f4c, 0x9c9077, 0xc9bea3, 0xebe2cb], rim: 0x7d7c84 };
const HEM: Ramp = { t: [0x2a241c, 0x4a4133, 0x716650, 0x978a6e, 0xb8ac90], rim: 0x605f66 };
const MAIL: Ramp = { t: [0x14161c, 0x2a2d36, 0x484d58, 0x737a87, 0xa4abb8], rim: 0x56617a };
/** The mail in shadow: under the vestment, on the legs. */
const DEEP: Ramp = { t: [0x0d0e13, 0x1a1c23, 0x2c3039, 0x464c58, 0x6c7482], rim: 0x3c4456 };
const STOLE: Ramp = { t: [0x250e0c, 0x451a14, 0x6c2c1c, 0x924626, 0xb86a3a], rim: 0x5e3c3a };
const SKIN: Ramp = { t: [0x351e18, 0x68402f, 0x9c6b4e, 0xc89670, 0xe8c29c], rim: 0x826666 };
const HAIR: Ramp = { t: [0x120b08, 0x241710, 0x3f2919, 0x5f4026, 0x805a38], rim: 0x40353a };
const BOOT: Ramp = { t: [0x140d0a, 0x281a12, 0x44301f, 0x67492e, 0x8a6643], rim: 0x463c38 };
const WOOD: Ramp = { t: [0x1b110a, 0x382416, 0x5e4025, 0x89633a, 0xb18a56], rim: 0x524640 };
const BRASS: Ramp = { t: [0x2b1a0b, 0x5b3a16, 0x926322, 0xc8953a, 0xf4d584], metal: true, rim: 0x97703c };
const lit = (h: number): Ramp => ({ t: [h, h, h, h, h], glow: true });
/** The coals in the censer; the light he calls, and the heart of it. */
const COAL = lit(0xff8a26), LIGHT = lit(0xffd873), HEART = lit(0xfff8dc);

/** His palette. Another look or a dye is a list of the same length in the same order. */
export const CLERIC_PAINTS: readonly Ramp[] = [VEST, HEM, MAIL, DEEP, STOLE, SKIN, HAIR, BOOT, WOOD, BRASS, COAL, LIGHT, HEART, GOLD, LEATHER, IRON, TRIM, BLADE, BLACK];
export const C = { VEST, HEM, MAIL, DEEP, STOLE, SKIN, HAIR, BOOT, WOOD, BRASS, COAL, LIGHT, HEART };
export const clericPaint = (r: Ramp): number => CLERIC_PAINTS.indexOf(r);

const like = (r: Ramp, t: Ramp['t'], rim: number, metal?: boolean): [Ramp, Ramp] => [r, { t, rim, metal }];
const swap = (...by: [Ramp, Ramp][]): readonly Ramp[] => CLERIC_PAINTS.map((r) => by.find(([a]) => a === r)?.[1] ?? r);
/** Pale linen: the stole over a dark habit or a red tabard. */
const LINEN: Ramp['t'] = [0x4a4336, 0x7c725d, 0xada288, 0xd6ccb2, 0xf2ead6];
const LOOKS: readonly (readonly Ramp[])[] = [
  CLERIC_PAINTS,
  // The friar: a brown habit, the sleeves of it for mail, a linen stole.
  swap(
    like(VEST, [0x18100a, 0x302116, 0x523a26, 0x775738, 0x9b7650], 0x544640), like(HEM, [0x100a07, 0x20160e, 0x38271a, 0x533b27, 0x6f5338], 0x3e3430),
    like(MAIL, [0x150e09, 0x2a1d13, 0x483321, 0x694c30, 0x8b6845], 0x4c403a), like(DEEP, [0x0f0a07, 0x1e150e, 0x342519, 0x4d3826, 0x665036], 0x3a302c),
    like(STOLE, LINEN, 0x8a8890),
  ),
  // The red tabard over the mail, the stole linen.
  swap(
    like(VEST, [0x25080a, 0x4a1011, 0x761a18, 0x9c2c22, 0xbe5038], 0x6e2c34), like(HEM, [0x170506, 0x300a0b, 0x4e1211, 0x6c1e19, 0x883428], 0x4c2028), like(STOLE, LINEN, 0x8a8890),
  ),
];

const half = (h: number): number => [16, 8, 0].reduce((o, s) => o | (Math.round(((h >> s) & 255) * 0.75) << s), 0);
const made = new Map<string, readonly Ramp[]>();
/** His paints in one of the three looks, with the dye worn over the vestment and its hem (and on a dark one the stole is linen, or it is lost). */
export function clericPaints(look = 0, cloth?: ClothLook): readonly Ramp[] {
  const base = LOOKS[look] ?? LOOKS[0], dye = cloth?.dye ? DYE[cloth.dye] : null;
  if (!dye) return base;
  const k = `${look}:${cloth!.dye}`;
  if (!made.has(k)) {
    const [c, s] = dye.map((x) => parseInt(x.slice(1), 16));
    const dark = (c >> 16) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11 < 100;
    made.set(k, base.map((r, i) => (i === 0 ? dyed(c, s) : i === 1 ? dyed(s, half(s)) : CLERIC_PAINTS[i] === STOLE && dark ? { t: LINEN, rim: 0x8a8890 } : r)));
  }
  return made.get(k)!;
}
