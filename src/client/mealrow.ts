/**
 * The pack's row for a fish kept for the road (shared/fishmeal.ts): what it gives and the jobs left, counting this
 * one while you're out on it (Game.mealOn). Nothing kept, nothing said.
 */
import { mealGives } from '../shared/fishmeal';
import { speciesOf } from '../shared/fishtune';
import type { Game } from './game';
import { FISHW } from './pastimewords';

export function mealRow(g: Game): string {
  const kept = g.profile.meal, on = g.mode === 'run' ? g.mealOn : null, m = on ?? kept;
  if (!m) return '';
  const same = !!kept && !!on && kept.fish === on.fish && kept.oz === on.oz;
  const left = on ? (same ? kept!.left : 0) + 1 : kept!.left, gives = mealGives(m);
  return FISHW.packRow(speciesOf(m.fish).name, FISHW.gives(gives.stat, gives.v), left);
}
