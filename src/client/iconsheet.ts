/** A test hook's contact sheet: every pack icon at every tier, as data URLs (scripts/iconsheet.cjs lays them out). */
import { TIER_ORDER } from '../shared/gear';
import type { Item } from '../shared/loot';
import type { PotionId } from '../shared/tuning';
import { itemIcon, potionIcon, relicIcon, skillIcon } from './itemicons';

const WEAPONS = ['sword', 'greatsword', 'rapier', 'spear', 'daggers', 'longbow', 'shortbow', 'crossbow', 'poisoner', 'wand', 'staff', 'spellblade', 'mace', 'flail', 'censer'];
const WEIGHTS = ['light', 'medium', 'heavy'];
const MODS = [[], [{ id: 'health', v: 12 }, { id: 'tough', v: 3 }], [{ id: 'damage', v: 7 }], [{ id: 'dodge', v: 5 }, { id: 'foot', v: 9 }]];

export function iconSheet() {
  const cols = [...WEAPONS, ...['armor', 'legs', 'head', 'hands', 'feet'].flatMap((s) => WEIGHTS.map((w) => s + '-' + w)), 'neck', 'ring'];
  const rows: { label: string; urls: string[] }[] = [];
  for (const q of TIER_ORDER) for (let v = 0; v < MODS.length; v++) {
    if (v > 1 && q !== 'plain' && q !== 'hungry' && q !== 'touched') continue;
    const mk = (c: string): Item => {
      const [s, w] = c.split('-'), base = { quality: q, traits: [], mods: MODS[v] } as unknown as Item;
      if (WEAPONS.includes(c)) return { ...base, kit: c } as Item;
      return { ...base, slot: s === 'armor' ? 'armor' : s, armor: w } as Item;
    };
    rows.push({ label: q + ' ' + v, urls: cols.map((c) => itemIcon(mk(c))) });
  }
  const extras = [relicIcon(), skillIcon(), ...['bitter', 'brandy', 'frost'].map((p) => potionIcon(p as PotionId))];
  rows.push({ label: 'extras', urls: extras });
  return { cols, rows };
}
