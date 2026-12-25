/**
 * The long draw and a Rogue unseen, measured: the self-play bot (sim/bot/abilsee.ts) against one camp of the real valley, with and without each.
 *   npx tsx scripts/abil.ts [--seeds=12] [--level=3] [--player=average] [--only=camp|reapers] [--say]
 */
import { registerHooks } from 'node:module';

registerHooks({ load: (url, context, next) => (url.endsWith('.css') ? { format: 'module', source: '', shortCircuit: true } : next(url, context)) });
void import('./abilrun').then((m) => m.main());
