/**
 * The crisp Mage's paints: his first look by hand (a violet robe and hat, a long grey beard, old gold), the ember and
 * the frost after looks3d.ts, the tailor's dyes on the robe and hat, and the light at the end of his wand, staff or
 * blade in the element his spells are in now. Each a list in the same order.
 */
import type { ClothLook } from '../../../shared/clothlook';
import type { Element } from '../../../shared/tuning';
import { DYE } from '../../clothlife';
import { BLACK, BLADE, GOLD, LEATHER, STEEL, type Ramp } from './paint';
import { dyed } from './rangerpaint';

const ROBE: Ramp = { t: [0x120c20, 0x21173a, 0x382a5c, 0x57457f, 0x8574ab], rim: 0x4c4c86 };
/** The mantle, the brim, the cloak: the robe's shadow. */
const DARK: Ramp = { t: [0x09070f, 0x130e20, 0x211936, 0x35294f, 0x514270], rim: 0x363666 };
/** Under the robe, and up its sleeves. */
const INNER: Ramp = { t: [0x08070b, 0x110f16, 0x1d1923, 0x2c2632, 0x3e3644], rim: 0x2a2c3a };
const HAIR: Ramp = { t: [0x3c3b42, 0x67666c, 0x9b9994, 0xcac6bc, 0xf1eee4], rim: 0x868ca0 };
const SKIN: Ramp = { t: [0x33201a, 0x633f2f, 0x966a4c, 0xc39570, 0xe6c29c], rim: 0x7c6464 };
const BOOT: Ramp = { t: [0x0f0b09, 0x1f1612, 0x35261c, 0x523b2a, 0x725640], rim: 0x3c3434 };
const WOOD: Ramp = { t: [0x170f0a, 0x302014, 0x523722, 0x7a5535, 0xa57c50], rim: 0x4a4040 };
const INK: Ramp = { t: [0x0b0a10, 0x16141d, 0x262230, 0x3f394c, 0x6e6680], rim: 0x363848 };
const SILVER: Ramp = { t: [0x23262f, 0x474c59, 0x7a8191, 0xaeb6c4, 0xeef2f8], metal: true, rim: 0x7c88a2 };
const BRASS: Ramp = { t: [0x281a0c, 0x553a18, 0x886024, 0xb58a3a, 0xe4c678], metal: true, rim: 0x8a683a };
const lit = (h: number): Ramp => ({ t: [h, h, h, h, h], glow: true });
/** The crystal: its body, and the heart of it. */
const GEM = lit(0xb48cff), HEART = lit(0xf4ecff);
const GEMS: Record<Element | '', [Ramp, Ramp]> = { '': [GEM, HEART], fire: [lit(0xff8a2c), lit(0xfff0b8)], frost: [lit(0x86cdf4), lit(0xf2fcff)], storm: [lit(0xf2dc50), lit(0xfffce0)] };

/** His palette. Another look, a dye or another element is a list of the same length in the same order. */
export const MAGE_PAINTS: readonly Ramp[] = [ROBE, DARK, INNER, HAIR, SKIN, BOOT, WOOD, INK, GEM, HEART, GOLD, LEATHER, STEEL, BLADE, BLACK];
export const M = { ROBE, DARK, INNER, HAIR, SKIN, BOOT, WOOD, INK, GEM, HEART };
export const magePaint = (r: Ramp): number => MAGE_PAINTS.indexOf(r);

const like = (r: Ramp, t: Ramp['t'], rim: number): [Ramp, Ramp] => [r, { t, rim }];
const swap = (from: readonly Ramp[], ...by: [Ramp, Ramp][]): readonly Ramp[] => MAGE_PAINTS.map((r, i) => by.find(([a]) => a === r)?.[1] ?? from[i]);
const LOOKS: readonly (readonly Ramp[])[] = [
  MAGE_PAINTS,
  // The ember: a red robe, brass, a black beard.
  swap(MAGE_PAINTS,
    like(ROBE, [0x1f0807, 0x41100d, 0x701d18, 0x9c3426, 0xc85e40], 0x6e3034), like(DARK, [0x120505, 0x260a09, 0x431210, 0x621f1a, 0x853a2c], 0x4a2228),
    like(HAIR, [0x070607, 0x100d0e, 0x1f1a1a, 0x352d2b, 0x50453f], 0x2c2c36), [GOLD, BRASS],
  ),
  // Frost: pale blue, silver, white hair.
  swap(MAGE_PAINTS,
    like(ROBE, [0x1b2a3a, 0x33495f, 0x54708c, 0x7e9cb6, 0xb4cdde], 0x6484a4), like(DARK, [0x101a25, 0x1f2e3e, 0x344a60, 0x4e6a82, 0x7490a6], 0x486480),
    like(HAIR, [0x5a5e68, 0x9094a0, 0xc4c8d0, 0xe8ebee, 0xffffff], 0xa4b0c4), like(SKIN, [0x4a322c, 0x86604e, 0xbe9478, 0xe8c6aa, 0xfdebd8], 0x98848a), [GOLD, SILVER],
  ),
];

const half = (h: number): number => [16, 8, 0].reduce((o, s) => o | (Math.round(((h >> s) & 255) * 0.58) << s), 0);
const made = new Map<string, readonly Ramp[]>();
/** His paints in one of the three looks, the dye worn over the robe, mantle and hat, his crystal lit in `el`. */
export function magePaints(look = 0, cloth?: ClothLook, el: Element | '' = ''): readonly Ramp[] {
  const base = LOOKS[look] ?? LOOKS[0], dye = cloth?.dye ? DYE[cloth.dye] : null;
  if (!dye && !el) return base;
  const k = `${look}:${cloth?.dye ?? 0}:${el}`;
  if (!made.has(k)) {
    const [gem, heart] = GEMS[el], [c, s] = (dye ?? ['#000000', '#000000']).map((x) => parseInt(x.slice(1), 16));
    made.set(k, base.map((r, i) => (dye && i === 0 ? dyed(c, s) : dye && i === 1 ? dyed(s, half(s)) : MAGE_PAINTS[i] === GEM ? gem : MAGE_PAINTS[i] === HEART ? heart : r)));
  }
  return made.get(k)!;
}
