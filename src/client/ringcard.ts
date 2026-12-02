/**
 * The card that rises when you tap a hero round the fire (docs/design/hero-select.md): the class's name
 * and tag line, its three looks, its ratings, the name box and CHOOSE, and TRY THE class. A class you
 * have a hero of shows that hero and PLAY instead (Kyle, 2026-11-15). (No fight preview: it confused.)
 * Markup only; title.ts handles the buttons.
 */
import type { HeroClass } from '../shared/tuning';
import { CLASSES, CLASS_NAME, CLASS_TAG, STATS } from '../shared/classes';
import { heroPortrait } from './sprites';
import { ROUTE1 } from './three/route1';
import { bust3d, portrait3d } from './three/portrait3d';
import { styledPortrait } from './heroportrait';
import { HOMEW } from './homewords';
import { shownTitle, titled } from '../shared/titles';
import type { Profile } from '../shared/progress';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** A look's picture: the jointed figure where the 2.5D figures are (three/portrait3d.ts), else the flat card. */
const picture = (cls: HeroClass, look: number) => (ROUTE1 && portrait3d(cls, look)) || heroPortrait(cls, look);
export const face = (cls: HeroClass, look = 0) => `<img class="face" alt="" src="${picture(cls, look).toDataURL()}">`;
/** Closer in, the head and shoulders, where the 2.5D figures are jointed (three/portrait3d.ts bust3d): the title's saved
 *  heroes (Kyle, 2026-11-30: "the more zoomed in face view"). Else the whole figure. */
export const bust = (cls: HeroClass, look = 0) => {
  // (Styled, Kyle 2026-12-01: "stylized and much cooler, not just zoomed in": heroportrait.ts.)
  const b = ROUTE1 && (styledPortrait(cls, look) ?? bust3d(cls, look));
  return b ? `<img class="face bust" alt="" src="${b.toDataURL()}">` : face(cls, look);
};

export interface CardOpts { cls: HeroClass; look: number; name: string; tryIt: boolean; skipWood: boolean }

export function ringCard(o: CardOpts): string {
  const c = o.cls, s = CLASSES[c];
  const looks = `<div class="looks">${[0, 1, 2].map((i) => `<button data-look="${i}" class="${i === o.look ? 'on' : ''}" aria-label="LOOK ${i + 1}">${face(c, i)}</button>`).join('')}</div>`;
  const bars = `<div class="bars">${STATS.map((k) => `<span>${k}</span><i>${'<em class="on"></em>'.repeat(s.stats[k])}${'<em></em>'.repeat(5 - s.stats[k])}</i>`).join('')}</div>`;
  const choose = `<div class="rname"><label class="name">NAME <input maxlength="12" value="${o.name}" autocomplete="off" spellcheck="false"></label>` +
      `<button data-newname class="ghost">NEW NAME</button></div><p class="nameerr" role="status"></p>` +
      `<button data-begin class="primary wide">CHOOSE</button>`;
  return `<div class="rhead"><h2 class="cname">${CLASS_NAME[c]}</h2><p class="ctag">${CLASS_TAG[c]}</p></div>${looks}${bars}${choose}` +
    (o.tryIt ? `<button data-try class="ghost wide">TRY THE ${CLASS_NAME[c]}</button>` : '') +
    (o.skipWood ? '<button data-skipwood class="ghost wide">SKIP THE TUTORIAL</button>' : '');
}

/** Your hero of the picked class: who they are, the class's ratings, PLAY (their slot `i`). */
export function ownCard(h: { cls: HeroClass; name: string; level: number; gold: number; weapon?: string }, i: number): string {
  const s = CLASSES[h.cls];
  const bars = `<div class="bars">${STATS.map((k) => `<span>${k}</span><i>${'<em class="on"></em>'.repeat(s.stats[k])}${'<em></em>'.repeat(5 - s.stats[k])}</i>`).join('')}</div>`;
  return `<div class="rhead"><h2 class="cname rown">${esc(titled(h.name, shownTitle(h as Profile)))}</h2><p class="ctag">${HOMEW.line(CLASS_NAME[h.cls], h.level, h.gold)}</p></div>${bars}` +
    `<button data-play="${i}" class="primary wide">PLAY</button>`;
}
