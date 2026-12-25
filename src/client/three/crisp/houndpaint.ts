/** The crisp hounds' paint: each breed's coats (client/houndcoats.ts, the panel's own colours) taken to five flat tones, cold in the shade as the heroes' cloth is. */
import type { HoundLook } from '../../../shared/houndlook';
import { palOf, type Pal } from '../../houndcoats';
import { BLACK, BONE, WOOD, type Ramp } from './paint';

const COLD = [0x12, 0x12, 0x1c];
/** `hex` as a ramp whose third and fourth tones are it, a little under and a little over. */
function ramp(hex: string, dim = 1): Ramp {
  const n = parseInt(hex.slice(1), 16), c = [16, 8, 0].map((s) => (n >> s) & 255);
  const tone = (k: number, cold: number): number => c.reduce((v, x, i) => (v << 8) | Math.min(255, Math.round((x * (1 - cold) + COLD[i] * cold) * k * dim)), 0);
  return { t: [tone(0.3, 0.45), tone(0.5, 0.3), tone(0.74, 0.12), tone(0.98, 0), tone(1.2, 0)], rim: tone(0.8, 0.3) };
}
const PINK: Ramp = { t: [0x2c0f12, 0x55201f, 0x8a3a38, 0xb65a52, 0xd0786c], rim: 0x8a4a4a };
const EYE: Ramp = { t: [0x0a0806, 0x1c130c, 0x4a2f16, 0x9a6a2c, 0xe8c070], metal: true, rim: 0x5a3c1c };

/** The places in a hound's palette: the coat, its dark, its light, its points, its rough hair, its stripes, its white, nose, eye, mouth, teeth, a stick. */
export const HD = { COAT: 0, DARK: 1, LIGHT: 2, POINT: 3, ROUGH: 4, STRIPE: 5, WHITE: 6, NOSE: 7, EYE: 8, PINK: 9, TOOTH: 10, STICK: 11 } as const;
const made = new Map<string, readonly Ramp[]>();
const of = (p: Pal, white: number): readonly Ramp[] => [ramp(p.B), ramp(p.D), ramp(p.L), ramp(p.P, white), ramp(p.R), ramp(p.S), ramp(p.W, 0.86), { ...BLACK, glow: false, t: [0x050506, 0x0c0b0e, 0x1a181d, 0x34323a, 0x6c6a74], metal: true, rim: 0x2c2c38 }, EYE, PINK, BONE, WOOD];
export function houndPaints(l?: Pick<HoundLook, 'breed' | 'coat'>): readonly Ramp[] {
  const breed = l?.breed ?? 'wolfhound', coat = l?.coat ?? 0, k = breed + coat;
  let r = made.get(k);
  if (!r) made.set(k, (r = of(palOf(breed, coat), breed === 'collie' ? 0.86 : 1)));
  return r;
}
