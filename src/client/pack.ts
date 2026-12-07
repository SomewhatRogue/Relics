/**
 * The pack (I, Tab, or PACK): your hero as a paper doll with what's on each part of them (docs/design/paper-doll.md:
 * HEAD over them and the NECK beside it, HAND and BODY each side, HANDS and two RINGs at the waist, LEGS and FEET
 * below, the BELT under all), and beside it the pack, a square a piece. Tap a piece (or point at it, with a mouse) for its card next to what you wear in that
 * slot now, every number with the change. Drag a piece onto its slot to wear it, or into the pack to
 * take it off. The world keeps going while it's open and your hero stands still; every change goes to
 * the room as an intent (sim/pack.ts).
 */
import { barWords } from '../shared/barword';
import { ELEMENT_NAME, LANTERN, POTION, POTIONS, RELICS, WEAPONS, type RelicId } from '../shared/tuning';
import { GEAR, full } from '../sim/pack';
import type { Hero } from '../sim/types';
import { COAL, COPY } from './copy';
import { heroSheet, potionRows } from './card';
import { cell, grid, plainKit, sideBySide } from './cells';
import { ghostIcon, itemIcon, potionIcon, relicIcon } from './itemicons';
import { drag } from './packdrag';
import { heroLook } from './sprites';
import { PACKW } from './storewords';
import { KNW } from './treewords';
import { fits, moveOf } from './packmoves';
export { moveOf };
import './pack.css';
import { relicCard } from './reliccard';
import { carriedRelic, relicRow } from './relicshelf';
import { RELICW } from './relicwords';
import { wantBar } from './wantbar';
import { WORN_SLOTS, isWornSlot } from '../shared/worn';
import { HEAD_NAME } from '../shared/loot';

/** The pack says how to compare once, the first time, then never again (Kyle, 2026-11-13: declutter). */
import { ROUTE1 } from './three/route1';
import { figure3d } from './three/portrait3d';
import { wornKey, wornOf } from './three/armour3d';
const HINT_KEY = 'relic.packHint';
const hintSeen = () => { try { return localStorage.getItem(HINT_KEY) === '1'; } catch { return true; } };
const seeHint = () => { try { localStorage.setItem(HINT_KEY, '1'); } catch { /* no storage */ } };

/** Where a piece is: in the pack (`bag:i`), in hand, worn (`armor`, `ring:k`), the relic carried, the skill, or on the belt (`belt:i`). */
export type Spot = string;
const el = (r: RelicId, h: Hero) => (h.augments[r] ? ' ' + ELEMENT_NAME[h.augments[r] as keyof typeof ELEMENT_NAME] : '');
const btn = (label: string, op: number, arg: number, cls = '') => `<button data-op="${op}" data-arg="${arg}" class="${cls}">${label}</button>`;
const figs = new Map<string, string>();
/** The hero's own sprite, facing you, as a picture. */
const figure = (cls: Parameters<typeof heroLook>[0], look: number) => figs.get(cls + look) ?? (figs.set(cls + look, heroLook(cls, look).down.c.toDataURL()), figs.get(cls + look)!);
/** Where the 2.5D figures are jointed: the hero jointed and dressed in what they wear (three/portrait3d.ts), 2x in the 60px doll. */
const dressed = (h: Hero) => {
  const c = ROUTE1 ? figure3d(h, 30, 46) : null;
  if (!c) return null;
  const k = 'd:' + h.weapon + (h.look ?? 0) + wornKey(wornOf(h)) + (h.clothLook?.dye ?? '');
  return figs.get(k) ?? (figs.set(k, c.toDataURL()), figs.get(k)!);
};

export class PackView {
  private el = document.createElement('div');
  open = false;
  private keys = ['', '', ''];
  private sel: Spot | null = null;
  private hover: Spot | null = null;
  private h: Hero | null = null;
  private parts: HTMLElement[];

  /** `tree`: open the knacks tree (treeui.ts), how many level-up picks wait, and whether you're in town. */
  /** `tree`: the knacks screen, picks waiting, in town; `relics`: which relics are still NEW, and one looked at. */
  constructor(private gear: (op: number, arg: number) => void, private blocked: () => boolean, private tree: { open: () => void; picks: () => number; town?: () => boolean; fresh?: () => string[]; seen?: (id: string) => void; eat?: (i: number) => void }) {
    this.el.id = 'pack';
    this.el.hidden = true;
    this.el.innerHTML = '<div class="head"></div><div class="top"></div><div class="detail"></div><div class="foot"></div>';
    this.parts = Array.from(this.el.children) as HTMLElement[];
    document.body.appendChild(this.el);
    const press = (e: Event) => {
      const b = (e.target as HTMLElement).closest('button') as HTMLButtonElement | null;
      if (!b) return;
      e.preventDefault();
      if (b.dataset.close !== undefined) return this.toggle(false);
      // (The card's own close, on a phone: put the piece down.)
      if (b.dataset.unpick !== undefined) return this.pick(null);
      if (b.dataset.tree !== undefined) return this.toggle(false), this.tree.open();
      // A fish from the creel (client/mealrow.ts), eaten.
      if (b.dataset.eat !== undefined) return this.tree.eat?.(Number(b.dataset.eat));
      this.gear(Number(b.dataset.op), Number(b.dataset.arg));
      this.pick(null);
    };
    this.el.addEventListener('click', press);
    this.el.addEventListener('touchend', press, { passive: false });
    drag(this.el, {
      can: (src, dst) => !!this.h && !!moveOf(this.h, src, dst, this.town()),
      drop: (src, dst) => {
        const m = this.h && moveOf(this.h, src, dst, this.town());
        if (m) this.gear(m[0], m[1]), this.pick(null);
      },
      tap: (src) => this.pick(this.sel === src ? null : src),
    });
    // With a mouse, pointing at a piece shows its card (a tap still chooses it).
    this.el.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;
      const t = (e.target as HTMLElement).closest('[data-src]') as HTMLElement | null;
      if (t && t.dataset.src !== this.hover) (this.hover = t.dataset.src!), (this.keys[1] = '');
    });
    addEventListener('keydown', (e) => {
      if (e.repeat || (e.target as HTMLElement).closest?.('input')) return;
      const k = e.key.toLowerCase();
      if (k === 'i' || k === 'tab') (e.preventDefault(), this.toggle());
      else if (k === 'escape' && this.open) this.toggle(false);
    });
  }

  private town = () => !!this.tree.town?.();

  toggle(on = !this.open): void {
    if (on && this.blocked()) return;
    this.open = on;
    this.el.hidden = !on;
    this.keys = ['', '', ''];
    this.sel = this.hover = null;
  }

  /** Choose a piece to look at (or none). */
  pick(src: Spot | null): void {
    this.sel = src;
    if (src) seeHint();
    this.keys = ['', '', ''];
    // A relic looked at is no longer NEW.
    const [s, i] = (src ?? '').split(':'), r = s === 'found' ? this.h?.found[Number(i)] : s === 'relic' && this.h ? carriedRelic(this.h) : undefined;
    if (r) this.tree.seen?.(r.id);
  }

  /** Your hero, with a square on each part that wears something. */
  private doll(h: Hero): string {
    const held = h.arms[h.weapon], sel = this.sel, look = dressed(h) ?? figure(WEAPONS[h.weapon].cls, h.look ?? 0);
    const slot = (name: string, inner: string) => `<div class="slot ${name}">${inner}</div>`;
    const hand = cell(held ?? null, 'hand', { dst: 'hand', sel, title: WEAPONS[h.weapon].name, icon: held ? undefined : itemIcon({ kit: h.weapon, quality: 'plain', traits: [] }), col: held ? undefined : '#e8e4ee' });
    const belt = Array.from({ length: POTION.belt }, (_, i) => cell(null, h.belt[i] ? 'belt:' + i : null, { dst: i === 0 ? 'belt' : undefined, sel, icon: h.belt[i] ? potionIcon(h.belt[i]) : undefined, col: h.belt[i] ? POTIONS[h.belt[i]].col : undefined, tag: i === 0 && h.belt[i] ? '1ST' : undefined })).join('');
    return '<div class="doll">' +
      // (A relic kind carried with no item, from before relics were items: the old square.)
      (h.relics[1] && !carriedRelic(h) ? slot('s-relic', cell(null, 'relic', { dst: 'relic', sel, title: PACKW.relic, icon: relicIcon(), col: '#ffd27a' })) : '') +
      slot('s-hand', hand) +
      slot('s-body', cell(h.armor, h.armor ? 'armor' : null, { dst: 'armor', sel, title: PACKW.body, ghost: ghostIcon('light') })) +
      // LEGS, in the square the skill had (docs/design/gear-levels.md section 4; the Gear chat).
      slot('s-legs', cell(h.legs ?? null, h.legs ? 'legs' : null, { dst: 'legs', sel, title: PACKW.legs, ghost: ghostIcon('legs-light') })) +
      WORN_SLOTS.map((w) => slot('s-' + w, cell(h.worn?.[w] ?? null, h.worn?.[w] ? w : null, { dst: w, sel, title: PACKW[w], ghost: ghostIcon(w === 'neck' ? 'neck' : `${w}-light`) }))).join('') +
      [0, 1].map((k) => slot('s-ring' + k, cell(h.rings[k] ?? null, h.rings[k] ? 'ring:' + k : null, { dst: 'ring', sel, title: PACKW.ring, ghost: ghostIcon('ring') }))).join('') +
      `<div class="fig"><img src="${look}" alt=""></div>` +
      `<div class="slot s-belt" title="${PACKW.belt}"><div class="beltrow">${belt}</div></div></div>`;
  }

  /** The card and buttons for what's chosen (or pointed at). */
  private detail(h: Hero): string {
    const at = this.sel ?? this.hover, [s, si] = (at ?? '').split(':'), i = Number(si), town = this.town();
    const under = (buttons = '', note = '') => (note ? `<div class="note">${note}</div>` : '') + (buttons ? `<div class="btns">${buttons}</div>` : '');
    const row = (inner: string, buttons = '', note = '') => inner + under(buttons, note);
    if (s === 'bag' && h.bag[i]) {
      const it = h.bag[i], hungry = it.quality === 'hungry';
      return sideBySide(h, it, false, under((fits(h, it.kit) ? btn(PACKW.wear, GEAR.equip, i, 'go') : '') + (!town && !hungry ? btn(COPY.drop, GEAR.drop, i, 'ghost') : ''), hungry ? PACKW.hungry : ''));
    }
    if (s === 'hand') {
      const held = h.arms[h.weapon];
      return row(held ? sideBySide(h, held, true) : `<b>${WEAPONS[h.weapon].name}</b><div class="tr">${COPY.plain}</div>`, held || h.weapon !== plainKit(h) ? btn(COPY.intoPack, GEAR.equip, -1, 'ghost') : '');
    }
    if (s === 'armor' && h.armor) return row(sideBySide(h, h.armor, true), btn(COPY.takeOff, GEAR.unarm, 0, 'ghost'));
    if (s === 'legs' && h.legs) return row(sideBySide(h, h.legs, true), btn(COPY.takeOff, GEAR.unlegs, 0, 'ghost'));
    if (isWornSlot(s) && h.worn?.[s]) {
      // The head piece can be kept out of sight (Kyle: "show cloak or helm as the option").
      const it = h.worn[s]!, nm = HEAD_NAME[it.armor ?? 'light'], look = s === 'head' ? btn(h.bareHead ? PACKW.showHead(nm) : PACKW.hideHead(nm), GEAR.bare, h.bareHead ? 0 : 1) : '';
      return row(sideBySide(h, it, true), look + btn(COPY.takeOff, GEAR.unwear, WORN_SLOTS.indexOf(s), 'ghost'));
    }
    if (s === 'ring' && h.rings[i]) return row(sideBySide(h, h.rings[i], true), h.rings[i].hungry === 'wedding' ? '' : btn(COPY.takeOff, GEAR.off, i, 'ghost'));
    if (s === 'relic' && h.relics[1]) {
      const it = carriedRelic(h);
      return row(it ? relicCard(it) : `<b>${RELICS[h.relics[1]].name}</b>${el(h.relics[1], h)}`, '', town ? RELICW.chooseAtChurch : RELICW.keptOnJob);
    }
    // The one carried is chosen at the church's reliquary (the relics chat, docs/design/relics.md section 3).
    if (s === 'relic') return row('', '', town ? RELICW.emptySlot : RELICW.keptOnJob);
    if (s === 'found' && h.found[i] && h.found[i] !== carriedRelic(h)) return row(relicCard(h.found[i]), '', town ? RELICW.chooseAtChurch : RELICW.keptOnJob);
    if (s === 'skill') return row(`<b>${RELICS[h.relics[0]].name}</b>${el(h.relics[0], h)}`, '', PACKW.skillLine);
    if (s === 'belt' && h.belt[i]) return row(`<b>${POTIONS[h.belt[i]].name}</b>${potionRows(h.belt[i], WEAPONS[h.weapon].cls)}`, (i ? btn(COPY.next, GEAR.front, i, 'go') : '') + btn(COPY.pour, GEAR.pour, i, 'ghost'));
    // Nothing chosen (the relics have their own row above, relicshelf.ts).
    return hintSeen() ? '' : row(`<div class="none">${matchMedia('(hover: hover)').matches ? PACKW.hover : PACKW.hint}</div>`);
  }

  /** Each frame: redraw only the parts whose contents have changed (and never mid-drag). */
  update(hero: Hero, satchel = ''): void {
    // (A friend's hero is the leader's word on it, patched in: any list not there yet reads as empty.)
    const h: Hero = { ...hero, found: hero.found ?? [], bag: hero.bag ?? [], belt: hero.belt ?? [], rings: hero.rings ?? [], arms: hero.arms ?? {}, augments: hero.augments ?? {} };
    this.h = h;
    if (!this.open || this.el.querySelector('.dragging')) return;
    const town = this.town(), fresh = this.tree.fresh?.() ?? [], gear = JSON.stringify([h.weapon, h.arms[h.weapon], h.bag, h.bagSize, h.relics, h.relicItem, h.found, h.augments, h.belt, h.armor, h.legs, h.worn, h.bareHead, h.rings, town, fresh]);
    const keys = [gear + this.sel + this.tree.picks(), gear + this.sel + this.hover, JSON.stringify([h.glow, h.weapon, h.armor, h.rings, h.arms[h.weapon], h.wantSeen ? h.want : -1, satchel])];
    const [head, top, detail, foot] = this.parts;
    if (keys[0] !== this.keys[0]) {
      const size = h.bagSize || 8, isFull = full(h);
      const picks = this.tree.picks();
      head.innerHTML = `<h2>${COPY.pack}</h2><i class="count${isFull ? ' full' : ''}" title="${PACKW.bag}">${h.bag.length} / ${size}</i><span>${town ? '' : COPY.stillGoing}</span>` +
        `<button data-tree class="kn${picks ? ' pick' : ''}"${picks ? ` aria-label="${COPY.knacks}, ${KNW.packPick(picks)}"` : ''}>${COPY.knacks}${picks ? ` <em>${picks}</em>` : ''}</button><button data-close class="x" aria-label="Close">&times;</button>`;
      top.innerHTML = this.doll(h) + `<div class="bag">` + grid(h.bag, size, 'bag', this.sel, 'bag') +
        (town ? '' : `<div class="tile drop" data-dst="drop"><i>${COPY.drop}</i></div>`) + (isFull && !town ? `<div class="note warn">${PACKW.fullJob}</div>` : '') + '</div>' +
        relicRow(h, this.sel, fresh);
    }
    if (keys[1] !== this.keys[1]) {
      const card = this.detail(h);
      detail.innerHTML = card && this.sel ? `<button data-unpick class="unpick" aria-label="Close">&times;</button>` + card : card;
    }
    if (keys[2] !== this.keys[2]) {
      const open = (foot.querySelector('details') as HTMLDetailsElement | null)?.open ?? false;
      foot.innerHTML = (WEAPONS[h.weapon].cls === 'HEALER' ? `<h3>${COAL.name} <i>${h.glow} / ${LANTERN.max}</i></h3><div class="none">${COAL.line}</div>` : '') +
        // The satchel (shared/materials.ts): what the land gave, when any is held.
        (satchel ? `<div class="none">${satchel}</div>` : '') +
        // The Want's bar, from the first talk about it (client/wantbar.ts, the Holy and hungry chat).
        (h.wantSeen ? wantBar(h) : '') +
        `<details${open ? ' open' : ''}><summary>${COPY.stats}</summary>${heroSheet(h)}</details>`;
    }
    this.keys = keys;
  }
}

