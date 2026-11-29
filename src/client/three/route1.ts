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

export const ROUTE1 = (typeof location !== 'undefined' && new URLSearchParams(location.search).has('route1')) || import.meta.env.VITE_ROUTE1 === '1';

// (Test builds only, Kyle 2026-11-28: "slow down the swing speed ... more anticipation and swing". The sword's three
// cuts wind up longer and swing longer; their damage goes up by the same share, so the Warrior's damage a second stays
// what it was and only the feel changes. Recovery is as it was. Remove with the test.)
if (ROUTE1) {
  for (const [i, [w, a]] of ([[0.18, 0.12], [0.16, 0.12], [0.28, 0.15]] as const).entries()) {
    const c = WEAPONS.sword.combo[i], before = c.windup + c.active + c.recover, after = w + a + c.recover;
    Object.assign(c, { windup: w, active: a, dmg: Math.round((c.dmg * after) / before) });
  }
  // (Kyle, 2026-11-29: the Cleric's sword cuts "too much": slower the same way, damage a second kept.)
  for (const [i, [w, a]] of ([[0.17, 0.12], [0.16, 0.12], [0.3, 0.15]] as const).entries()) {
    const c = WEAPONS.censer.combo[i], before = c.windup + c.active + c.recover, after = w + a + c.recover;
    Object.assign(c, { windup: w, active: a, dmg: Math.round((c.dmg * after) / before) });
  }
  // (Kyle, 2026-11-29: the greatsword cut as a longsword is, a full arc "but keep it slow": the sweep itself takes
  // longer so the arc reads; damage a second kept.)
  for (const c of WEAPONS.greatsword.combo) {
    const before = c.windup + c.active + c.recover, after = c.windup + 0.24 + c.recover;
    Object.assign(c, { active: 0.24, dmg: Math.round((c.dmg * after) / before) });
  }
  WEAPONS.greatsword.heavy.active = 0.22;
  // (Kyle, 2026-11-29: the Rogue walks slower holding his throw. Was 0.7 of his pace.)
  WEAPONS.daggers.chargeSpeed = 0.5;
}

const KNIFE = new Set([undefined, 'lunger', 'looter']);
/** The kits route 1 draws: the Warrior's sword and shield, the Rogue's daggers and chain sickle (`rapier`), the Mage's
 * three and the Cleric's three (route1figs.ts builds and poses each). */
const KITS = new Set(['sword', 'daggers', 'rapier', 'wand', 'staff', 'spellblade', 'mace', 'censer', 'flail', 'longbow', 'shortbow', 'crossbow', 'greatsword', 'spear', 'poisoner']);
export const route1Hero = (h: Hero) => ROUTE1 && KITS.has(h.weapon) && h.act !== 'down' && h.act !== 'carry';
/** Every scrapper route 1 has gear for (gob3d.ts GOB_VARIANTS), not the named, and the butcher. */
export const route1Foe = (e: Enemy) => ROUTE1 && (e.kind === 'butcher' || (e.kind === 'scrapper' && GOB_VARIANTS.has(e.variant))) && !e.name && !e.boss && !e.corpse && !(e.act === 'dead' && (e.death !== '' || e.eaten || e.ashed));

/** Empty the cards of the figures drawn as models. After cards3d's putCards. */
export function emptyCards(f: Figs, room: ArenaRoom, lerp: Lerp): void {
  const none = () => {};
  for (const h of room.heroes) if (route1Hero(h)) {
    const [x, z] = lerp('h:' + h.id, h.x, h.y);
    f.put('h' + h.id, x, bodyLv(room.map, x, z, h.z) * LEDGE_H, z, none, { pool: 0 });
  }
  for (const e of room.enemies) if (route1Foe(e)) {
    const [x, z] = lerp('e:' + e.id, e.x, e.y);
    f.put('e' + e.id, x, bodyLv(room.map, x, z, Math.max(0, e.z ?? 0)) * LEDGE_H, z, none, { pool: 0 });
  }
}

// (Test builds only: any error shows on screen, top left, with a frame counter beside it, so a freeze on a phone
// says whether the page stopped drawing or threw.)
if (ROUTE1 && typeof window !== 'undefined') {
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
