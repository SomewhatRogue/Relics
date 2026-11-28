/**
 * The colours the vector pack icons (iconvec.ts) are drawn in. A weapon's come from the same tier table the hand and
 * the floor use (weaponlook.ts tintOf), so a forged blade is dark steel with a silver edge in the bag too; armour's tier
 * is in its metalwork (iron trim, the tier's own colour on forged and pre-war, gold on touched and turning, black iron
 * with red veins on hungry); the small variety (stone colour, studs, strap, crest) is seeded from the item's mods.
 */
import { TIERS } from '../shared/gear';
import type { Item, Tier } from '../shared/loot';
import type { WeaponLook } from '../shared/gearlook';
import { elCol, PAINT, tintOf, VEIN } from './weaponlook';
import { mix, tone, type Ramp } from './iconvec';

export interface WPal { steel: Ramp; fit: Ramp; grip: Ramp; wood: Ramp; /** Green veins on the metal: how many (0 none). */ veins: number; vein: string; /** The element's colour, or none. */ el?: string }

/** A weapon look's colours by role, dark to light. `special` is a named piece's own main colour, blended into its metal. */
export function weaponPal(look: WeaponLook, special?: string): WPal {
  const t = tintOf(look), v = PAINT[look.tier].veins;
  const steel: Ramp = { d: t('#5a5560'), m: t('#9aa4ae'), l: t('#eef2f5') };
  if (special) for (const k of ['d', 'm', 'l'] as const) steel[k] = mix(steel[k], special, k === 'l' ? 0.35 : 0.55);
  return { steel, fit: tone(t('#d4a537')), grip: tone(t('#3a2a1a')), wood: tone(t('#6b4a2b')), veins: v ? Math.round(18 / v) : 0, vein: VEIN, el: elCol(look) };
}

export const GEMS: Ramp[] = [['#6a1420', '#b82e3c', '#f0707a'], ['#143a6a', '#2e6cc0', '#80b8ff'], ['#14502a', '#2ea85a', '#80f0a8'], ['#7a4a0a', '#d8962a', '#ffd870'], ['#4a1a6a', '#8a46c8', '#d0a0ff'], ['#0e5a60', '#2eb4b8', '#90f4f0']].map(([d, m, l]) => ({ d, m, l }));

export interface APal {
  tier: Tier;
  /** Steel for mail and plate (black iron on hungry). */
  metal: Ramp;
  /** The trim: rims, buckles, rivets. */
  trim: Ramp;
  leather: Ramp;
  cloth: Ramp;
  /** The tier's own colour on the trim (forged and pre-war), else null. */
  accent: string | null;
  /** Hungry's red veins, else null. */
  vein: string | null;
  gem: Ramp;
  studs: boolean;
  crest: boolean;
  strap: boolean;
}

export function armourPal(tier: Tier, seed = 0): APal {
  const hungry = tier === 'hungry', gold = tier === 'touched' || tier === 'turning', col = TIERS[tier].col, tinted = tier === 'forged' || tier === 'tolmouth';
  const steel: Ramp = tier === 'plain' ? { d: '#3a3d46', m: '#6a6e78', l: '#aeb4be' } : { d: '#343c4e', m: '#7a8496', l: '#e4eaf4' };
  return {
    tier, accent: tinted ? col : null, vein: hungry ? '#e0302a' : null,
    metal: hungry ? { d: '#09080b', m: '#25222b', l: '#58525e' } : steel,
    trim: hungry ? { d: '#0a090c', m: '#2c2832', l: '#6a6476' } : gold ? { d: '#6a4210', m: '#d4a537', l: '#ffe49a' } : tinted ? { d: mix(col, '#000000', 0.55), m: col, l: mix(col, '#ffffff', 0.55) } : { d: '#2a2830', m: '#5e5c6a', l: '#a4a2b2' },
    leather: { d: '#3a2412', m: '#8a5a30', l: '#c8905a' }, cloth: { d: '#34402a', m: '#66784a', l: '#a2b476' },
    gem: GEMS[(seed & 7) % GEMS.length], studs: !!(seed & 8), crest: !!(seed & 16), strap: !!(seed & 32),
  };
}

/** A small number from an item's modifiers: the same piece is always drawn the same, two differ. 0 means none. */
export function seedOf(it: Pick<Item, 'mods'>): number {
  const s = (it.mods ?? []).map((m) => m.id + ':' + m.v).join(',');
  if (!s) return 0;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 63) + 1;
}
