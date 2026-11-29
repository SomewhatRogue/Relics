/**
 * Loot on the floor as the pack's smooth icons (Kyle, 2026-11-28: "make everything use the new icons"): each drop
 * and dropped potion an <img> over the 2.5D view at full screen resolution (the 3D canvas and its overlay are drawn
 * small and scaled up, which would crush a smooth icon to pixels), stood at its spot on the floor, bobbing a little,
 * a soft glow round it in its tier's colour. Unlit, so loot reads in the dark like a find. Drawing only.
 */
import type { Item } from '../../shared/loot';
import { itemCol } from '../uniquelook';
import { bodyLv } from '../../shared/heights';
import { levelAt } from '../../shared/arena';
import type { ArenaRoom } from '../../sim/room';
import { itemIcon, potionIcon } from '../itemicons';
import type { PotionId } from '../../shared/potions';
import { LEDGE_H } from './ground';
import type { Proj } from './overlay3d';

/** The icon's width as a share of a tile; how far it bobs (share of its size). */
const SIZE = 0.95, BOB = 0.05;

export class LootCards {
  readonly host = document.createElement('div');
  private els = new Map<string, HTMLImageElement>();

  constructor() {
    Object.assign(this.host.style, { position: 'fixed', left: '0', top: '0', width: '0', height: '0', pointerEvents: 'none', display: 'none' });
    this.host.id = 'loot3d';
  }

  show(on: boolean): void {
    this.host.style.display = on ? 'block' : 'none';
  }

  /** `k`: screen (CSS) pixels per render pixel; `ppu`: render pixels per tile. */
  draw(room: ArenaRoom, meId: string, P: Proj, k: number, ppu: number, now: number): void {
    const seen = new Set<string>(), size = ppu * k * SIZE;
    const put = (key: string, src: string, x: number, y: number, glow: string | null, n: number) => {
      seen.add(key);
      let el = this.els.get(key);
      if (!el) {
        el = Object.assign(document.createElement('img'), { alt: '', draggable: false });
        Object.assign(el.style, { position: 'absolute', left: '0', top: '0', transformOrigin: '50% 100%', willChange: 'transform' });
        this.host.append(el), this.els.set(key, el);
      }
      if (el.getAttribute('src') !== src) el.src = src;
      el.style.width = el.style.height = size + 'px';
      el.style.filter = glow ? `drop-shadow(0 0 ${Math.max(2, size * 0.08)}px ${glow}) drop-shadow(0 ${size * 0.06}px ${size * 0.05}px rgba(0,0,0,.6))` : `drop-shadow(0 ${size * 0.06}px ${size * 0.05}px rgba(0,0,0,.6))`;
      const [sx, sy] = P(x, bodyLv(room.map, x, y, levelAt(room.map, x, y)) * LEDGE_H, y);
      const bob = Math.sin(now * 2.2 + n * 1.7) * size * BOB;
      el.style.transform = `translate(${sx * k - size / 2}px, ${sy * k - size * 0.92 + bob}px)`;
    };
    for (const d of room.drops) {
      if (d.owner && d.owner !== meId) continue;
      const col = itemCol(d.item as Item), plain = d.item.quality === 'plain' || d.item.quality === 'fine';
      put('d' + d.id, itemIcon(d.item), d.x, d.y, plain && !d.item.unique ? null : col, d.id);
    }
    for (const p of room.pickups) if (p.potion) put('p' + p.id, potionIcon(p.potion as PotionId), p.x, p.y, null, p.id);
    for (const [key, el] of this.els) if (!seen.has(key)) el.remove(), this.els.delete(key);
  }
}
