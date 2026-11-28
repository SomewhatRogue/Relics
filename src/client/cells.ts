/**
 * The squares gear sits in (the pack, the vault, Tobin's buyback, the forge), and the side-by-side
 * card: a piece next to what you wear in that slot now, with every number the room uses for both and
 * the difference, green better, red worse. Shared by the pack (pack.ts) and the town stores (stores.ts).
 */
import { CLASS_KITS, WEAPONS, itemName, slotOf, type Item } from '../shared/tuning';
import type { Hero } from '../sim/types';
import { itemCol } from './uniquelook';
import { card, compare } from './card';
import { itemIcon } from './itemicons';
import { isWornSlot } from '../shared/worn';
import './cells.css';

const esc = (s: string) => s.replace(/"/g, '&quot;');

/** One square: a piece's picture in its tier's colour, its level, or an empty place. `src` makes it pickable. */
export function cell(it: Item | null, src: string | null, opts: { dst?: string; sel?: string | null; label?: string; icon?: string; col?: string; dim?: boolean; tag?: string; ghost?: string; title?: string } = {}): string {
  const col = opts.col ?? (it ? itemCol(it) : '#3a3546');
  const cls = `tile${it || opts.icon ? '' : ' empty'}${src && src === opts.sel ? ' sel' : ''}${opts.dim ? ' dim' : ''}${it ? ' q-' + (it.unique ? 'unique' : it.quality) : ''}`;
  const icon = opts.icon ?? (it ? itemIcon(it) : '');
  const name = it ? itemName(it) : opts.label ?? opts.title ?? '';
  // `ghost`: an empty slot's faint picture of what goes there, in place of a word (the pack).
  return `<div class="${cls}" style="--t:${col}" title="${esc(name)}"${src && (it || opts.icon) ? ` data-src="${src}"` : ''}${opts.dst ? ` data-dst="${opts.dst}"` : ''}>` +
    (icon ? `<img src="${icon}" alt="">` : opts.ghost ? `<img class="ghost" src="${opts.ghost}" alt="">` : '') + (it?.level ? `<b>+${it.level}</b>` : '') + (opts.tag ? `<em>${opts.tag}</em>` : '') +
    (opts.label ? `<i>${opts.label}</i>` : '') + '</div>';
}

/** A grid of `size` squares, filled from `items` in order; `prefix:i` is each one's pick. `dim`: a piece shown dim (one a keeper won't take). */
export function grid(items: Item[], size: number, prefix: string, sel: string | null, dst?: string, tags?: (it: Item, i: number) => string, dim?: (it: Item) => boolean): string {
  const n = Math.max(size, items.length);
  return `<div class="cells"${dst ? ` data-dst="${dst}"` : ''}>` +
    Array.from({ length: n }, (_, i) => cell(items[i] ?? null, items[i] ? `${prefix}:${i}` : null, { sel, dst, tag: items[i] && tags ? tags(items[i], i) : undefined, dim: !!items[i] && !!dim?.(items[i]) })).join('') + '</div>';
}

/** What `it` would take the place of: the weapon in hand, the armor worn, the older ring once both are on. */
export function wornFor(h: Hero, it: Item): Item | null {
  const s = slotOf(it);
  if (s === 'weapon') return h.arms[h.weapon] ?? null;
  if (s === 'armor') return h.armor;
  if (s === 'legs') return h.legs ?? null;
  if (isWornSlot(s)) return h.worn?.[s] ?? null;
  return h.rings.length >= 2 ? h.rings[0] : null;
}

/** This piece's card with what wearing it changes inside it (Riteborn's way, Kyle 2026-11-28), and what's worn
 *  there now a tap away under it. A piece for another class: just its card. */
export function sideBySide(h: Hero, it: Item, wornNow = false, mid = ''): string {
  const fits = !it.kit || WEAPONS[it.kit].cls === WEAPONS[h.weapon].cls;
  if (!fits) return `<div class="pair one"><div class="side">${card(it, h)}</div></div><div class="cmp none">Not for your class.</div>` + mid;
  if (wornNow) return `<div class="pair one"><div class="side"><div class="was">WORN</div>${card(it, h)}</div></div>` + mid;
  const on = wornFor(h, it), plain = slotOf(it) === 'weapon' && !on ? `<b>${WEAPONS[h.weapon].name}</b><div class="tr">Plain. No modifiers.</div>` : '';
  const was = on ? card(on, h) : plain || `<div class="tr">Nothing worn there.</div>`;
  return `<div class="pair one"><div class="side">${card(it, h, false, compare(h, it))}<details class="vsworn"><summary>WORN NOW</summary>${was}</details></div></div>` + mid;
}

/** The plain kit a class starts with (in hand when nothing better is). */
export const plainKit = (h: Hero) => CLASS_KITS[WEAPONS[h.weapon].cls][0];
