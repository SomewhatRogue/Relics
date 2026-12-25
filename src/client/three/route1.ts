/**
 * Route 1 of the character look (`?route1`): the sword-and-shield Warrior and the knife goblins drawn as low-poly
 * models by the 2.5D view (knight3d.ts, gob3d.ts), everyone else as today's cards. Which figures it takes, and their
 * cards emptied so they don't draw twice (the models bring their own shadow pool). Only draws.
 */
import { WEAPONS } from '../../shared/weapons';
import { GOB_VARIANTS } from './gob3d';
import type { ArenaRoom } from '../../sim/room';
import type { Enemy, Hero } from '../../sim/types';
import type { Figs } from './figs3d';
import type { Lerp } from './actors3d';
import { bodyLv } from '../../shared/heights';
import { LEDGE_H } from './ground';

/**
 * The jointed figures are the 2.5D look (Kyle, 2026-11-29: "make this the new 2.5D option"); `?route1=0` shows the
 * cards and box figures as they were, for comparing only.
 */
export const ROUTE1 = typeof location === 'undefined' || new URLSearchParams(location.search).get('route1') !== '0';
/** The test aids (the on-screen error box and frame counter, the trial's kit button): `?route1` asked for by name. */
export const R1TEST = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('route1') === '') || import.meta.env.VITE_ROUTE1 === '1';

/** The spiders route 1 draws jointed (spider3dr1.ts). */
export const SPIDERS = new Set(['spider', 'brood', 'nest']);
const KNIFE = new Set([undefined, 'lunger', 'looter']);
/** The kits route 1 draws: the Warrior's sword and shield, the Rogue's daggers and claws (`rapier`), the Mage's
 * three and the Cleric's three (route1figs.ts builds and poses each). */
const KITS = new Set(['sword', 'daggers', 'rapier', 'wand', 'staff', 'spellblade', 'mace', 'censer', 'flail', 'longbow', 'shortbow', 'crossbow', 'greatsword', 'spear', 'poisoner']);
/** Drawn crisp, a hero who is down or hung by the ankle has poses for it (crisp/fallen.ts, crisp/borne.ts; crispon.ts sets this); else the card draws them, upside down on its rope (sim/snares.ts). */
export const ALWAYS = { on: false };
// (Carrying a goblin overhead too, Kyle 2026-12-07: the goblin is jointed across their arms, actors3d.ts `held`.)
export const route1Hero = (h: Hero) => ROUTE1 && KITS.has(h.weapon) && (ALWAYS.on || (h.act !== 'down' && !h.hoisted));
/** Every scrapper route 1 has gear for (gob3d.ts GOB_VARIANTS), named ones too, the butcher, spiders and the practice dummies (dummy3dr1.ts), and of the bosses the Hempen Man (hempen3d.ts). */
export const DUMMIES = new Set(['dummy', 'swingDummy']);
/** The scrappers that are not goblins but have their own jointed figure: the wolf (wolf3d.ts) and the log-carriers (logcarry3d.ts). */
export const BEASTS = new Set(['wolf', 'log']);
/** Bosses with jointed bodies of their own (doorkeep3d.ts, haulier3d.ts, listener3d.ts, leechman3d.ts), beside the Hempen Man. */
const JOINTED_BOSSES = new Set(['latch', 'hasp', 'haulier', 'listener', 'leechman']);
export const route1Foe = (e: Enemy) => ROUTE1 && (JOINTED_BOSSES.has(e.boss?.who ?? '') || ((e.kind === 'butcher' || SPIDERS.has(e.kind) || DUMMIES.has(e.kind) || (e.kind === 'scrapper' && (GOB_VARIANTS.has(e.variant) || BEASTS.has(e.variant ?? '')))) && (!e.boss || e.boss.who === 'hempen'))) && e.corpse !== 'carried' && !(e.act === 'dead' && (e.eaten || e.ashed || (e.death !== '' && !goblinDeath(e))));

/**
 * A goblin's death the jointed figure plays itself (death3d.ts: in two, beheaded, cut open, run through, burned,
 * burst into its pieces), wolves, spiders, the log carriers and the jointed bosses too. The nest keeps its flat
 * death drawing; shattered and drowned leave nothing but the gore.
 */
const goblinDeath = (e: Enemy) => (!e.boss || e.boss.who === 'hempen' || JOINTED_BOSSES.has(e.boss.who)) && e.kind !== 'nest' && !DUMMIES.has(e.kind) && (e.death === 'halve' || e.death === 'behead' || e.death === 'opened' || e.death === 'fall' || e.death === 'burn' || e.death === 'burst');

/** Empty the cards of the figures drawn as models (`fell`: the dead drawn crisp, whatever they died of). After cards3d's putCards. */
export function emptyCards(f: Figs, room: ArenaRoom, lerp: Lerp, fell: (e: Enemy) => boolean = () => false): void {
  const none = () => {};
  for (const h of room.heroes) if (route1Hero(h)) {
    const [x, z] = lerp('h:' + h.id, h.x, h.y);
    f.put('h' + h.id, x, bodyLv(room.map, x, z, h.z) * LEDGE_H, z, none, { pool: 0 });
  }
  for (const e of room.enemies) if (route1Foe(e) || fell(e)) {
    const [x, z] = lerp('e:' + e.id, e.x, e.y);
    f.put('e' + e.id, x, bodyLv(room.map, x, z, Math.max(0, e.z ?? 0)) * LEDGE_H, z, none, { pool: 0 });
  }
}

// (Test links only (`?route1`): any error shows on screen, top left, with a frame counter beside it, so a freeze on a phone
// says whether the page stopped drawing or threw.)
if (R1TEST && typeof window !== 'undefined') {
  (window as unknown as { __houndSheet: () => Promise<string> }).__houndSheet = () => import('./houndsheet').then((m) => m.houndSheet());
  (window as unknown as { __armourSheet: () => Promise<string> }).__armourSheet = () => import('./armoursheet').then((m) => m.armourSheet());
  const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;max-width:100vw;margin:0;padding:4px 6px;font:11px/1.3 monospace;color:#fff;background:rgba(120,0,0,.85);white-space:pre-wrap;pointer-events:none;display:none';
  const tick = document.createElement('div');
  tick.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 2px);transform:translateX(-50%);z-index:99999;font:10px monospace;color:#9f9;background:rgba(0,0,0,.5);padding:0 3px;pointer-events:none';
  const add = () => document.body && !box.isConnected && document.body.append(box, tick);
  const show = (s: string) => (add(), (box.style.display = 'block'), (box.textContent = (s + '\n\n' + box.textContent).slice(0, 1800)));
  addEventListener('error', (e) => show('ERROR ' + (e.error?.stack || e.message)));
  addEventListener('unhandledrejection', (e) => show('REJECTED ' + (e.reason?.stack || e.reason)));
  const ce = console.error.bind(console);
  console.error = (...a: unknown[]) => (show('console.error ' + a.map((x) => (x instanceof Error ? x.stack : String(x))).join(' ')), ce(...a));
  let n = 0, t0 = performance.now();
  const f = (t: number) => {
    n++;
    if (t - t0 >= 1000) add(), (tick.textContent = Math.round((n * 1000) / (t - t0)) + ' fps'), (n = 0), (t0 = t);
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
