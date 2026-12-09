/**
 * One self-play run in Node, and the command line's table (docs/selfplay.md). Not run on its own: scripts/selfplay.ts
 * is the command (it loads this once styles can be imported under tsx), and tests/selfplay.test.ts calls `playOnce`.
 */
import { TICK, CLASS_ORDER, type HeroClass, type RelicId, type WeaponId } from '../src/shared/tuning';
import { SCENARIOS } from '../src/sim/bot/scenarios';
import { line, type Report } from '../src/sim/bot/tally';
import { heldSummary } from '../src/sim/bot/held';
import { Game } from '../src/client/game';
import { SelfPlay, type PlayOpts } from '../src/client/selfplay';
import { gearKind } from '../src/sim/bot/gearbot';
import { playerKind, PLAYER_KINDS } from '../src/sim/bot/react';

const store = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage ??= { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };

/** One whole run of a scenario as `cls`, and its report. */
export function playOnce(cls: HeroClass, o: PlayOpts): Report {
  store.clear();
  const g = new Game();
  g.create(cls, 'BOT');
  if (g.mode === 'wood') g.skipWood();
  const play = new SelfPlay(g, o);
  // (A stop well past the time asked for, in case a scenario never ends itself.)
  for (let n = 0; !play.done && n < (o.most + 60) / TICK; n++) {
    const ev = g.step(TICK, play.intent());
    play.heard(ev, TICK);
  }
  return play.report();
}

export function main(argv: string[]): void {
  const flag = (k: string, d = '') => argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
  const scenario = argv.find((a) => !a.startsWith('--'));
  const cls = flag('class', 'WARRIOR').toUpperCase() as HeroClass;
  if (!scenario || !CLASS_ORDER.includes(cls)) {
    console.error(`usage: npx tsx scripts/selfplay.ts <scenario> [--class=${CLASS_ORDER.join('|')}] [--kit=] [--skill=] [--party=1..4] [--level=N] [--gear=starter|level|good] [--player=${PLAYER_KINDS.join('|')}] [--seeds=N] [--seed=1] [--most=secs] [--undying] [--json]\nscenarios: ${SCENARIOS.join(', ')}`);
    process.exit(2);
  }
  const seeds = Number(flag('seeds', '1')), from = Number(flag('seed', '1')), all: Report[] = [];
  for (let s = from; s < from + seeds; s++) {
    const r = playOnce(cls, { scenario, kit: (flag('kit') || undefined) as WeaponId | undefined, skill: (flag('skill') || undefined) as RelicId | undefined, party: Math.max(1, Math.min(4, Number(flag('party', '1')))), level: Number(flag('level', '1')), gear: gearKind(flag('gear'), Number(flag('level', '1'))), player: playerKind(flag('player')), seed: s, most: Number(flag('most', scenario.startsWith('land') ? '120' : '240')), undying: argv.includes('--undying') });
    all.push(r);
    console.log(JSON.stringify(r));
  }
  if (argv.includes('--json')) return;
  const h = all[0], avg = (f: (r: Report) => number) => (all.reduce((s, r) => s + f(r), 0) / all.length).toFixed(1);
  console.log(`\n${h.scenario}: ${h.party} x ${h.cls} (${h.kit}, ${h.skill}), level ${h.level}, ${h.gear} gear, a ${h.player} player${h.undying ? ', undying' : ''}`);
  for (const r of all) console.log(line(r));
  if (all.length > 1) console.log(`over ${all.length} seeds: cleared ${all.filter((r) => r.cleared).length}, secs ${avg((r) => r.secs)}, downs ${avg((r) => r.downs)}, taken ${avg((r) => r.taken.total)}, dealt ${avg((r) => r.dealt.total)}`);
  for (const l of heldSummary(all.map((r) => r.held).filter((h) => h.length > 1))) console.log(l);
}
