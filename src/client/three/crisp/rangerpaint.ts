/**
 * The crisp Ranger's paints: her first look by hand (a green hood, auburn hair, brown leather, goose feathers), the trapper
 * and the hill warden after looks3d.ts, and the tailor's dyes on the hood, mantle and cloak, each a list in the same order.
 */
import type { ClothLook } from '../../../shared/clothlook';
import { DYE } from '../../clothlife';
import { BLACK, BLADE, GOLD, IRON, LEATHER, type Ramp } from './paint';

const HOOD: Ramp = { t: [0x0a1614, 0x142a23, 0x224236, 0x376149, 0x5f8c5e], rim: 0x355f5b };
const CLOAK: Ramp = { t: [0x060e0d, 0x0b1916, 0x122722, 0x1d3a2f, 0x30533e], rim: 0x20433f };
const TUNIC: Ramp = { t: [0x170f0b, 0x2f2016, 0x4e3725, 0x745538, 0x9c7a50], rim: 0x524640 };
const HOSE: Ramp = { t: [0x0d0e0d, 0x1a1c19, 0x2b2e28, 0x41453a, 0x585c4c], rim: 0x363c40 };
const BOOT: Ramp = { t: [0x120c09, 0x251911, 0x3e2b1c, 0x5f4429, 0x83623c], rim: 0x443a36 };
const SKIN: Ramp = { t: [0x3c2019, 0x744432, 0xac7050, 0xdca484, 0xf5d2b6], rim: 0x8c6c6c };
const HAIR: Ramp = { t: [0x260d08, 0x4f1d0e, 0x863817, 0xb85824, 0xe08a44], rim: 0x74382c };
const FEATHER: Ramp = { t: [0x4c4840, 0x807a6b, 0xb4ae99, 0xdcd7c4, 0xf8f5e8], rim: 0x9298a8 };
const YEW: Ramp = { t: [0x2a180c, 0x553417, 0x8a5b28, 0xbf8c42, 0xe6c078], rim: 0x6e5038 };
/** Cord and fur: the lacing, the trapper's edge to the hood. */
const FUR: Ramp = { t: [0x211b14, 0x3f3527, 0x665843, 0x8e7d60, 0xb5a482], rim: 0x5c5650 };

/** Her palette. Another look or a dye is a list of the same length in the same order. */
export const RANGER_PAINTS: readonly Ramp[] = [HOOD, CLOAK, TUNIC, HOSE, BOOT, SKIN, HAIR, FEATHER, YEW, FUR, LEATHER, GOLD, IRON, BLADE, BLACK];
export const R = { HOOD, CLOAK, TUNIC, HOSE, BOOT, SKIN, HAIR, FEATHER, YEW, FUR };
export const rangerPaint = (r: Ramp): number => RANGER_PAINTS.indexOf(r);

const part = (h: number, k: number, warm = 0): number => [16, 8, 0].reduce((o, s, i) => o | (Math.max(0, Math.min(255, Math.round(((h >> s) & 255) * k + warm * [10, 9, 6][i]))) << s), 0);
/** Five tones round a cloth's own colour and its shadow's (clothlife.ts DYE says both). */
export function dyed(cloth: number, shade: number): Ramp {
  const lum = ((cloth >> 16) * 0.3 + ((cloth >> 8) & 255) * 0.59 + (cloth & 255) * 0.11) / 255, up = 1.34 - 0.32 * Math.min(1, lum * 1.6);
  return { t: [part(shade, 0.5), part(shade, 0.95), part(cloth, 0.9), part(cloth, up), part(cloth, up * 1.26, 1)], rim: part(cloth, 1.15, 1) };
}
const like = (r: Ramp, t: Ramp['t'], rim: number): [Ramp, Ramp] => [r, { t, rim }];
const swap = (...by: [Ramp, Ramp][]): readonly Ramp[] => RANGER_PAINTS.map((r) => by.find(([a]) => a === r)?.[1] ?? r);
const LOOKS: readonly (readonly Ramp[])[] = [
  RANGER_PAINTS,
  // A trapper: a brown hood, deep brown skin, a black beard, red fletching.
  swap(
    like(HOOD, [0x150e09, 0x2a1e14, 0x47331f, 0x6b4f30, 0x937148], 0x544538), like(CLOAK, [0x0f0a07, 0x1d140d, 0x302217, 0x4a3623, 0x665035], 0x3e342c),
    like(SKIN, [0x1c100b, 0x3a2217, 0x633f2b, 0x8c5e42, 0xb58562], 0x5a4844), like(HAIR, [0x060506, 0x0e0c0e, 0x1b181a, 0x2f2a2c, 0x474143], 0x2a2c38),
    like(TUNIC, [0x15110c, 0x2b241a, 0x4a3e2e, 0x6c5c44, 0x908064], 0x4c4a48), like(FEATHER, [0x360c0a, 0x641714, 0x982a22, 0xc84836, 0xe88060], 0x8a4040),
  ),
  // A hill warden: a grey-blue hood, pale, a fair fringe, white fletching.
  swap(
    like(HOOD, [0x11161e, 0x202a36, 0x374655, 0x566a7c, 0x8398a6], 0x4a5e74), like(CLOAK, [0x0c1017, 0x171e28, 0x262f3c, 0x3b4858, 0x586878], 0x34435a),
    like(SKIN, [0x4a2c24, 0x885a48, 0xc48e70, 0xeec2a0, 0xffe6d0], 0x9a7c7c), like(HAIR, [0x3c2a14, 0x6c4e26, 0xa07c40, 0xd2ae68, 0xf2d898], 0x8a7450),
    like(TUNIC, [0x121110, 0x262320, 0x403b36, 0x5f5850, 0x82796e], 0x464a50), like(FEATHER, [0x5a5850, 0x918e82, 0xc6c3b6, 0xecebe0, 0xffffff], 0xa2a8b6),
  ),
];

const made = new Map<string, readonly Ramp[]>();
/** Her paints in one of the three looks, with the dye worn over the hood, mantle and cloak. */
export function rangerPaints(look = 0, cloth?: ClothLook): readonly Ramp[] {
  const base = LOOKS[look] ?? LOOKS[0], dye = cloth?.dye ? DYE[cloth.dye] : null;
  if (!dye) return base;
  const k = `${look}:${cloth!.dye}`;
  if (!made.has(k)) {
    const [c, s] = dye.map((x) => parseInt(x.slice(1), 16));
    made.set(k, base.map((r, i) => (i === 0 ? dyed(c, s) : i === 1 ? dyed(s, part(s, 0.55)) : r)));
  }
  return made.get(k)!;
}
