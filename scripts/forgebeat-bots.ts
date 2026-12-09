// Self-play for the forge on the beat (docs/design/forge-on-the-beat.md): bots with set timing errors, random
// taps and mashing, 100 seeds at each plus (+1 to +5, the families in turn), the mean quality and temper each earns.
// npx tsx scripts/forgebeat-bots.ts
import { BEAT, forgeQuality, forgeTemper, newForge, stepForge, type ForgeState } from '../src/shared/forgebeat';
import { Rng } from '../src/shared/rng';
import { FAMILIES, type FamilyId } from '../src/shared/forgeparts';

const fams = Object.keys(FAMILIES) as FamilyId[];

const play = (s: ForgeState, f: number[]) => { const set = new Set(f); while (!s.over) stepForge(s, set.has(s.frame)); return s; };
const r = new Rng(77);
const bots: [string, (s: ForgeState) => number[]][] = [
  ['on beat, error 0.05 s', (s) => s.blows.map((b) => Math.round((b.at + r.range(-0.05, 0.05)) * BEAT.fps))],
  ['on beat, error 0.12 s', (s) => s.blows.map((b) => Math.round((b.at + r.range(-0.12, 0.12)) * BEAT.fps))],
  ['always 0.1 s late', (s) => s.blows.map((b) => Math.round((b.at + 0.1) * BEAT.fps))],
  ['random taps', (s) => s.blows.map(() => Math.round(r.range(0, s.end) * BEAT.fps))],
  ['mashing 3 a second', (s) => Array.from({ length: Math.floor(s.end * 3) }, (_, i) => i * 20)],
];
for (let plus = 1; plus <= 5; plus++) {
  const s0 = newForge(1, plus);
  console.log(`+${plus}: ${Math.round(60 / s0.beat)} a minute, ${s0.blows.length} blows, ${s0.end.toFixed(1)} s`);
  for (const [name, mk] of bots) {
    const q: number[] = [], tp: number[] = [];
    for (let i = 0; i < 100; i++) {
      const mkS = () => newForge(1000 + i, plus, fams[i % fams.length]);
      const s = play(mkS(), mk(mkS()));
      q.push(forgeQuality(s)), tp.push(forgeTemper(s));
    }
    const m = (a: number[]) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(2);
    console.log('  ' + name.padEnd(24), 'quality', m(q), 'min', Math.min(...q).toFixed(2), 'temper', m(tp));
  }
}
