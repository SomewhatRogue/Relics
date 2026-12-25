/**
 * The townsfolk's paints: twelve cloths a person is dressed in (skin, hair, coat and so on), each swapped by name for one off the dyer's
 * shelf below, and the plain stuffs everyone shares. The shelf is what a town has left after a siege: browns, greys, faded greens; a
 * person wears one bright thing at most (`BRIGHT`). Each cloth is five flat tones, its shadows gone cool and its lights warm.
 */
import { BLACK, BONE, GOLD, IRON, LEATHER, STONE, TRIM, WOOD, type Ramp } from './paint';

const mix = (a: number, b: number, k: number): number => [16, 8, 0].reduce((o, s) => o | (Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k) << s), 0);
const by = (h: number, k: number): number => [16, 8, 0].reduce((o, s) => o | (Math.min(255, Math.round(((h >> s) & 255) * k)) << s), 0);
/** Five tones of a cloth from the one it shows in plain light; `cool` what its shadows lean to. */
export const cloth = (h: number, cool = 0x140f20): Ramp => ({ t: [mix(by(h, 0.3), cool, 0.35), mix(by(h, 0.54), cool, 0.18), by(h, 0.78), h, mix(by(h, 1.22), 0xffe9c0, 0.08)], rim: mix(by(h, 0.72), 0x5a6a88, 0.32) });
const RED = 0x2a0a0c;

/** The dyer's shelf. */
export const DYES = {
  soot: 0x37343a, ash: 0x67625c, slate: 0x4e5a66, dusk: 0x4c4a5e, violet: 0x625a6c, umber: 0x54402f, bark: 0x6a4f38, clay: 0x855a40, dun: 0x827056, sand: 0x9c8762, straw: 0xb29455, ochre: 0xa8792f, rust: 0x96502c,
  madder: 0x7c2c3a, wine: 0x5e2630, blood: 0x9a2a26, brick: 0x8c4234, moss: 0x4d5a3c, olive: 0x64633f, fern: 0x4f7048, teal: 0x2f6a62, blue: 0x3f5878, ink: 0x2c3458, plum: 0x70345c, linen: 0xb5a88e, bleached: 0xd2c7ae, wool: 0x8f8a80,
} as const;
export type Dye = keyof typeof DYES;
const SKINS = { fair: 0xc8977a, ruddy: 0xbd7d60, tan: 0xa77650, brown: 0x80533a, dark: 0x5c3a2a, old: 0xba967e } as const;
const HAIRS = { black: 0x2f2a30, brown: 0x573a26, chestnut: 0x7a4526, red: 0x9c4a22, fair: 0xb08c4c, grey: 0x8b8788, white: 0xcfcbc6, iron: 0x625f64 } as const;
export type Skin = keyof typeof SKINS;
export type Hair = keyof typeof HAIRS;

/** What a person is dressed in: each a place in the palette, not a colour. */
const own = (h: number): Ramp => cloth(h);
export const F = {
  SKIN: cloth(SKINS.fair, RED), HAIR: own(HAIRS.brown), COAT: own(DYES.ash), SKIRT: own(DYES.umber), LINEN: own(DYES.linen), HOSE: own(DYES.bark), BOOT: own(DYES.umber),
  APRON: own(DYES.dun), OVER: own(DYES.slate), HAT: own(DYES.bark), BRIGHT: own(DYES.blood), PATCH: own(DYES.sand),
};
type Slot = keyof typeof F;
const lit = (h: number): Ramp => ({ t: [h, h, h, h, h], glow: true });
/** The stuffs nobody dyes: and fire, lamplight, a hot iron, dried blood, water in a pail, chalk. */
export const STUFF = { STEEL: TRIM, LEATHER, WOOD, IRON, GOLD, STONE, BONE, BLACK, FIRE: lit(0xff9a3c), LIGHT: lit(0xffd98a), HOT: lit(0xffe9b8), STAIN: cloth(0x6e1f1c, RED), WET: cloth(0x4e6a78), CHALK: cloth(0xc8c6bc) };
export const FOLK_PAINTS: readonly Ramp[] = [...Object.values(F), ...Object.values(STUFF)];
export const P = { ...F, ...STUFF };
export type Paint = keyof typeof P;

export type Colours = Partial<Record<Exclude<Slot, 'SKIN' | 'HAIR'>, Dye>> & { skin?: Skin; hair?: Hair };
const made = new Map<string, readonly Ramp[]>();
/** A person's palette. What is not said is what everyone wears; a patch and the lining go with the coat. */
export function folkPaints(c: Colours): readonly Ramp[] {
  const k = JSON.stringify(c);
  let l = made.get(k);
  if (!l) {
    const slots = Object.keys(F) as Slot[];
    made.set(k, (l = FOLK_PAINTS.map((r, i) => {
      const s = slots[i];
      if (s === 'SKIN') return cloth(SKINS[c.skin ?? 'fair'], RED);
      if (s === 'HAIR') return own(HAIRS[c.hair ?? 'brown']);
      const d = s && (c[s] ?? (s === 'SKIRT' ? c.COAT : undefined));
      return d ? own(DYES[d]) : r;
    })));
  }
  return l;
}
