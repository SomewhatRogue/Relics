/**
 * Small pixel pictures for the pack's cells: what kind of thing a piece is at a glance, drawn in code on a 24 by 24
 * grid (Kyle, 2026-11-28; the tile way, iconkit.ts) and kept as images, outlined dark so steel reads as steel. A weapon
 * is in its tier's stuff (weaponlook.ts); body, legs, head, hands and feet carry the tier in their metalwork and a small
 * variety from their modifiers (icons24armour.ts, icons24worn.ts). Named pieces keep their 12 pixel art, doubled.
 */
import { elementTraitOf } from '../shared/edges';
import { POTIONS, slotOf, type Item, type PotionId } from '../shared/tuning';
import { lookKey, weaponLookOf } from '../shared/gearlook';
import { elCol, tintPixel } from './weaponlook';
import { NAMED_ICON } from './namedart';
import { NAMED_ARMOUR_ART } from './namedarmourart';
import { drawIcon, lookOf, seedOf, type Paint24, type Px } from './iconkit';
import { WEAPONS_A } from './icons24weapons';
import { WEAPONS_B } from './icons24weapons2';
import { ARMOUR_ART } from './icons24armour';
import { WORN_ART } from './icons24worn';
import { SMALL_ART, flask } from './icons24small';
import { named12, namedBody } from './icons24named';

const ART: Record<string, Paint24> = { ...WEAPONS_A, ...WEAPONS_B, ...ARMOUR_ART, ...WORN_ART, ...SMALL_ART };
const PLAIN = lookOf('plain');
const STEEL_FACE = '#c4cad4';

/** The 12 grid painter type the relic pictures (relicicons.ts) still use. */
export type Paint = (px: (x: number, y: number, c: string) => void, line: (a: number, b: number, c: number, d: number, col: string) => void) => void;
/** Paint on a 12 by 12 grid (doubled onto the 24 one) with a dark outline ring (the relic kinds, relicicons.ts). */
export const draw = (key: string, paint: Paint): string => drawIcon('12/' + key, (g) => paint(g.px, g.line), PLAIN, 2);

/** The picture for a piece of gear: a weapon in its tier's stuff, its element a spark at the tip; armour by tier. */
export function itemIcon(it: Item): string {
  const s = slotOf(it), key = s === 'weapon' ? it.kit ?? 'sword' : s === 'armor' ? it.armor ?? 'light' : s === 'legs' ? 'legs-' + (it.armor ?? 'light') : s === 'neck' ? 'neck' : s === 'ring' ? 'ring' : s + '-' + (it.armor ?? 'light');
  const el = elementTraitOf(it), look = s === 'weapon' ? weaponLookOf(it) : null;
  if (look) {
    const tint = tintPixel(look), elc = !/bow/.test(key) && elCol(look), named = look.named ? NAMED_ICON[look.named] : undefined;
    const wrap = (px: Px): Px => (x, y, c) => px(x, y, elc && c.toLowerCase() === STEEL_FACE ? elc : tint(c, x, y));
    const art = named ? named12(named) : ART[key] ?? ART.sword, spark = el === 'ember' ? '#ff6a2a' : el === 'rime' ? '#9fe8ff' : '#e8e07a';
    return drawIcon('w/' + key + (el ?? '') + '/' + lookKey(look), (g, o) => { art(g, o); if (el) { g.px(named ? 11 : 23, 0, spark); if (!named) g.px(22, 0, spark), g.px(23, 1, spark); } }, PLAIN, named ? 2 : 1, wrap);
  }
  const named = s === 'armor' && (it.unique || it.hungry) ? NAMED_ARMOUR_ART[(it.unique ?? it.hungry)!] : undefined;
  if (named) return drawIcon('armor/' + (it.unique ?? it.hungry), namedBody(named), PLAIN, 2);
  const seed = seedOf(it);
  return drawIcon(key + '/' + it.quality + '/' + seed, ART[key] ?? ART.light, lookOf(it.quality, seed));
}
export const relicIcon = () => drawIcon('relic', ART.relic, PLAIN);
/** What an empty slot shows, faint, in place of its name: a tunic for the body, a ring, a relic. */
export const ghostIcon = (key: 'light' | 'legs-light' | 'ring' | 'relic' | 'head-light' | 'hands-light' | 'feet-light' | 'neck') => drawIcon('ghost/' + key, ART[key], PLAIN);
export const skillIcon = () => drawIcon('skill', ART.skill, PLAIN);
export const potionIcon = (id: PotionId): string => drawIcon('potion' + id, flask(POTIONS[id]?.col ?? '#c84a3a'), PLAIN);
