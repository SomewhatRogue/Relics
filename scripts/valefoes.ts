/**
 * The valley's three ways of fighting on open ground (shared/vale/foes.ts), measured: a bot of each class walks up to one of the packs
 * that has it, on the real map, and what came of each run, horn and line is counted.
 *   npx tsx scripts/valefoes.ts [runner|runners|horn|line|all] [--class=WARRIOR,RANGER,ROGUE] [--levels=1,3,5] [--player=average] [--seeds=8] [--kit=] [--skill=] [--secs=60] [--plain] [--say]
 */
import { registerHooks } from 'node:module';

registerHooks({ load: (url, context, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context)) });
void import('./valefoesrun').then((m) => m.main(process.argv.slice(2)));
