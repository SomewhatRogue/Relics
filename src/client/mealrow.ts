/**
 * The pack's row for a fish kept for the road (shared/fishmeal.ts): what it gives and the jobs left, counting this
 * one while you're out on it (Game.mealOn). Nothing kept, nothing said.
 */
import { mealGives, mealJobs } from '../shared/fishmeal';
import { creelHolds, eatFish } from '../shared/creel';
import { fishIcon } from './fishart';
import { sfx } from './sfx';
import { speciesOf, weighs } from '../shared/fishtune';
import type { Game } from './game';
import { WEAPONS } from '../shared/weapons';
import { FISHW } from './pastimewords';

export function mealRow(g: Game): string {
  const kept = g.profile.meal, on = g.mode === 'run' ? g.mealOn : null, m = on ?? kept;
  if (!m) return '';
  const same = !!kept && !!on && kept.fish === on.fish && kept.oz === on.oz;
  const left = on ? (same ? kept!.left : 0) + 1 : kept!.left, gives = mealGives(m);
  return FISHW.packRow(speciesOf(m.fish).name, FISHW.gives(gives.stat, gives.v, WEAPONS[g.hero.weapon].cls), left);
}

/** The fish asked about (eating it ends the one you ate before): its place in the creel, till asked again or eaten. */
let asking: number | null = null;

/**
 * The creel (shared/creel.ts): each fish, what eating it gives, and EAT; with a fish already in you, the first tap asks
 * (Kyle, 2026-11-30: "replace effect, ask first"). Any time, in town or out: a meal counts from the next job on.
 * Nothing shown without a creel.
 */
export function creelRow(g: Game): string {
  const pr = g.profile, c = pr.catch ?? [];
  if (!pr.creel && !c.length) return '';
  const rows = c.map((f, i) => {
    const gv = mealGives(f), ask = asking === i && !!pr.meal;
    return `<li><img src="${fishIcon(f.fish)}" alt=""><span>${speciesOf(f.fish).name} <small>${weighs(f.oz)}, ${FISHW.gives(gv.stat, gv.v, WEAPONS[g.hero.weapon].cls)}, ${FISHW.jobs(mealJobs(f.fish, f.oz))}</small></span>` +
      `<button data-eat="${i}" class="${ask ? 'warn' : 'ghost'}">${ask ? FISHW.packSwap : FISHW.packEat}</button></li>`;
  }).join('');
  return `<h3>${pr.creel ? FISHW.creel : FISHW.carried} <i>${c.length} / ${creelHolds(pr)}</i></h3>` + (rows ? `<ul class="creel">${rows}</ul>` : '');
}

/** EAT pressed: asked first when another fish is still in you, then eaten. */
export function creelEat(g: Game, i: number): void {
  const pr = g.profile;
  if (pr.meal && asking !== i) return void (asking = i);
  asking = null;
  if (eatFish(pr, i)) g.keep(), sfx.loot();
}
