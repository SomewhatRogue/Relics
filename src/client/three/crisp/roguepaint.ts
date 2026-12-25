/**
 * The crisp Rogue's paints: the first look by hand (a charcoal hood, a plum wrap, violet-black leather, grey bindings, old gold), the
 * cutpurse and night after looks3d.ts, and the tailor's dyes on the hood and the cloak, each a list in the same order.
 */
import type { ClothLook } from '../../../shared/clothlook';
import { DYE } from '../../clothlife';
import { BLACK, BLADE, GOLD, IRON, type Ramp } from './paint';
import { dyed } from './rangerpaint';

const HOOD: Ramp = { t: [0x100f17, 0x22202d, 0x3b384b, 0x5a566d, 0x827d97], rim: 0x4a5072 };
const CLOAK: Ramp = { t: [0x07060a, 0x0f0e15, 0x1a1822, 0x292633, 0x3d394b], rim: 0x282b40 };
/** The torn ends of the wrap, and the wrap over the mouth. */
const WRAP: Ramp = { t: [0x1e0a1b, 0x3c1434, 0x642452, 0x8c3b6c, 0xb4648f], rim: 0x5e3464 };
const JERKIN: Ramp = { t: [0x0c090f, 0x19141e, 0x2b2332, 0x43384c, 0x5e5068], rim: 0x39384e };
const HOSE: Ramp = { t: [0x09080c, 0x131118, 0x211d28, 0x332e3c, 0x474052], rim: 0x2e3044 };
/** What the shins and forearms are bound in: the palest thing on him but his blades. */
const BAND: Ramp = { t: [0x1d1b22, 0x3a3742, 0x625e6b, 0x8f8a98, 0xbcb7c2], rim: 0x5c6078 };
const STRAP: Ramp = { t: [0x170f0b, 0x2f2018, 0x4e3729, 0x72533d, 0x967356], rim: 0x4a3e3c };
const BONE: Ramp = { t: [0x3a352a, 0x6e6654, 0xa89e84, 0xd6cdb2, 0xf6f0dc], rim: 0x8c8878 };
const CANE: Ramp = { t: [0x1c0f0a, 0x3a1f12, 0x62381c, 0x8f5a2e, 0xbd854a], rim: 0x5a443c };
const lit = (h: number): Ramp => ({ t: [h, h, h, h, h], glow: true });
const EYE = lit(0xdccbff);

/** His palette. Another look or a dye is a list of the same length in the same order. */
export const ROGUE_PAINTS: readonly Ramp[] = [HOOD, CLOAK, WRAP, JERKIN, HOSE, BAND, STRAP, BONE, CANE, EYE, GOLD, IRON, BLADE, BLACK];
export const D = { HOOD, CLOAK, WRAP, JERKIN, HOSE, BAND, STRAP, BONE, CANE, EYE };
export const roguePaint = (r: Ramp): number => ROGUE_PAINTS.indexOf(r);

const like = (r: Ramp, t: Ramp['t'], rim: number): [Ramp, Ramp] => [r, { t, rim }];
const swap = (...by: [Ramp, Ramp][]): readonly Ramp[] => ROGUE_PAINTS.map((r) => by.find(([a]) => a === r)?.[1] ?? r);
const LOOKS: readonly (readonly Ramp[])[] = [
  ROGUE_PAINTS,
  // The cutpurse: a brown hood and cloak, a red wrap, brown leather.
  swap(
    like(HOOD, [0x140d09, 0x2a1d15, 0x483426, 0x6c513c, 0x947358], 0x54463e), like(CLOAK, [0x0e0906, 0x1e150e, 0x33241a, 0x4e3a2a, 0x6b523c], 0x40362e),
    like(WRAP, [0x2a0906, 0x54140e, 0x8a2418, 0xba4028, 0xe07a50], 0x803838), like(JERKIN, [0x120c08, 0x261a12, 0x40301f, 0x604a32, 0x826848], 0x4a4038),
    like(HOSE, [0x0f0a07, 0x1f1610, 0x34271c, 0x4d3c2c, 0x675240], 0x3c342e), like(BAND, [0x221a12, 0x443626, 0x6e5a42, 0x9a8264, 0xc4ac8a], 0x625648), [EYE, lit(0xffe2b0)],
  ),
  // Night: black from hood to boot, a pale bone wrap, and a mask of it.
  swap(
    like(HOOD, [0x060609, 0x0f0e14, 0x1c1b23, 0x302e39, 0x4b4856], 0x2c3044), like(CLOAK, [0x040406, 0x0a090d, 0x141319, 0x232129, 0x36333e], 0x20232f),
    like(WRAP, [0x3a352a, 0x6e6654, 0xa89e84, 0xd6cdb2, 0xf6f0dc], 0x8c8878), like(JERKIN, [0x060508, 0x0e0c11, 0x1a171f, 0x2b2731, 0x403b48], 0x272838),
    like(HOSE, [0x050507, 0x0c0b0f, 0x16141a, 0x25222b, 0x36323d], 0x21222e), like(BAND, [0x111015, 0x24222a, 0x3e3b46, 0x5d5966, 0x7f7a88], 0x3e4154), [EYE, lit(0xb8e4ff)],
  ),
];

const half = (h: number): number => [16, 8, 0].reduce((o, s) => o | (Math.round(((h >> s) & 255) * 0.58) << s), 0);
const made = new Map<string, readonly Ramp[]>();
/** His paints in one of the three looks, with the dye worn over the hood and the cloak. */
export function roguePaints(look = 0, cloth?: ClothLook): readonly Ramp[] {
  const base = LOOKS[look] ?? LOOKS[0], dye = cloth?.dye ? DYE[cloth.dye] : null;
  if (!dye) return base;
  const k = `${look}:${cloth!.dye}`;
  if (!made.has(k)) {
    const [c, s] = dye.map((x) => parseInt(x.slice(1), 16));
    made.set(k, base.map((r, i) => (i === 0 ? dyed(c, s) : i === 1 ? dyed(s, half(s)) : r)));
  }
  return made.get(k)!;
}
