/**
 * Self-play in Node, numbers only (docs/selfplay.md): a bot plays a scenario through the client's own Game, headless,
 * and what happened is printed, one JSON line a seed and then a short table.
 *   npx tsx scripts/selfplay.ts <scenario> [--class=WARRIOR] [--kit=sword] [--skill=horn] [--party=1] [--level=1] [--gear=starter|level|good] [--player=good|average|new]
 *     [--seeds=1] [--seed=1] [--most=240] [--undying] [--json]
 * Scenarios: doorkeepers, haulier, hempen, listener, leechman, job:short|medium|long, deep:<floor>, land[:<id>].
 * (The game's pages import their styles; under tsx a style sheet is read as nothing, then the runner is loaded.)
 */
import { registerHooks } from 'node:module';

registerHooks({
  load: (url, context, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context)),
});
void import('./selfplayrun').then((m) => m.main(process.argv.slice(2)));
