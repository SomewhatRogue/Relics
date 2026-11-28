/**
 * The pack's pictures for each cell: what kind of thing a piece is at a glance, drawn smooth and sharp in code
 * (Kyle, 2026-11-28: the 24 pixel icons were "not high res, not clean and smooth"; iconvec.ts) and kept as images. A
 * weapon is in its tier's stuff (weaponlook.ts), an element lights its tip; body, legs, head, hands and feet carry the
 * tier in their metalwork and a small variety from their modifiers (iconvecpal.ts). A named piece is its base kit's
 * icon in the named art's main colour, with a small gold mark. The world stays pixel art; only the pack is vector.
 */
import { slotOf, POTIONS, type Item, type PotionId } from '../shared/tuning';
import { lookKey, weaponLookOf } from '../shared/gearlook';
import { NAMED_ICON } from './namedart';
import { NAMED_ARMOUR_ART } from './namedarmourart';
import { tintOf } from './weaponlook';
import { mix, render, type Ctx } from './iconvec';
import { armourPal, seedOf, weaponPal, type APal } from './iconvecpal';
import { BODY, LEGS } from './iconvecarmour';
import { HEAD, HANDS, FEET } from './iconvecworn';
import { neck, ring, relic, skill, flask } from './iconvecsmall';
import { WEAPON_ART } from './iconvecweapons2';

export { draw, type Paint } from './relicpx';

type Art = (c: Ctx, a: APal) => void;
const PLAIN = armourPal('plain');
const WORN: Record<string, Record<string, Art>> = { legs: LEGS, head: HEAD, hands: HANDS, feet: FEET };

/** The drawing for an armour or jewellery key: 'light' (a body), 'legs-heavy', 'head-medium', 'neck', 'ring'. */
function artOf(key: string): Art {
  if (key === 'neck') return neck;
  if (key === 'ring') return ring;
  const m = /^(legs|head|hands|feet)-(\w+)$/.exec(key), table = m ? WORN[m[1]] : BODY, w = m ? m[2] : key;
  return table[w] ?? table.light;
}

const mainColour = new Map<string, string | undefined>();
/** A named weapon's own main colour: the commonest colour in its old pixel art that is not plain weapon stuff. */
function mainOf(named: string): string | undefined {
  if (mainColour.has(named)) return mainColour.get(named);
  const paint = (NAMED_ICON as Record<string, ((px: (x: number, y: number, c: string) => void, line: (a: number, b: number, c: number, d: number, col: string) => void) => void) | undefined>)[named];
  const plain = tintOf({ tier: 'plain' }), count = new Map<string, number>(), note = (col: string, n = 1) => { const k = col.toLowerCase(); if (/^#[0-9a-f]{6}$/.test(k) && plain(k) === k && k !== '#14121a') count.set(k, (count.get(k) ?? 0) + n); };
  paint?.((_x, _y, col) => note(col), (a, b, c, d, col) => note(col, Math.max(Math.abs(c - a), Math.abs(d - b), 1) + 1));
  const lum = (h: string) => parseInt(h.slice(1, 3), 16) + parseInt(h.slice(3, 5), 16) + parseInt(h.slice(5, 7), 16);
  const best = [...count.entries()].filter(([h]) => lum(h) > 150).sort((x, y) => y[1] - x[1])[0]?.[0];
  mainColour.set(named, best);
  return best;
}

/** The picture for a piece of gear: a weapon in its tier's stuff, its element a spark at the tip; armour by tier. */
export function itemIcon(it: Item): string {
  const s = slotOf(it), key = s === 'weapon' ? it.kit ?? 'sword' : s === 'armor' ? it.armor ?? 'light' : s === 'legs' ? 'legs-' + (it.armor ?? 'light') : s === 'neck' ? 'neck' : s === 'ring' ? 'ring' : s + '-' + (it.armor ?? 'light');
  if (s === 'weapon') {
    const look = weaponLookOf(it), art = WEAPON_ART[key] ?? WEAPON_ART.sword, special = look.named ? mainOf(look.named) : undefined;
    return render('w/' + key + '/' + lookKey(look), art.rot, (c) => art.draw(c, weaponPal(look, special)), !!look.named);
  }
  const named = s === 'armor' && (it.unique || it.hungry) ? NAMED_ARMOUR_ART[(it.unique ?? it.hungry)!] : undefined;
  if (named) {
    const r = { d: named.dark, m: named.main, l: mix(named.main, '#ffffff', 0.45) }, a: APal = { ...armourPal(it.quality, 0), metal: r, leather: r, cloth: r };
    return render('armor/' + (it.unique ?? it.hungry) + '/' + key, false, (c) => artOf(key)(c, a), true);
  }
  const seed = seedOf(it);
  return render(key + '/' + it.quality + '/' + seed, false, (c) => artOf(key)(c, armourPal(it.quality, seed)));
}
export const relicIcon = () => render('relic', false, (c) => relic(c));
/** What an empty slot shows, faint, in place of its name: a tunic for the body, a ring, a relic. */
export const ghostIcon = (key: 'light' | 'legs-light' | 'ring' | 'relic' | 'head-light' | 'hands-light' | 'feet-light' | 'neck') => render('ghost/' + key, false, (c) => (key === 'relic' ? relic(c) : artOf(key)(c, PLAIN)));
export const skillIcon = () => render('skill', false, (c) => skill(c));
export const potionIcon = (id: PotionId): string => render('potion' + id, false, flask(POTIONS[id]?.col ?? '#c84a3a'));
