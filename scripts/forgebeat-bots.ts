// Self-play for the forge on the beat (docs/design/forge-on-the-beat.md): bots with set timing errors, random
// taps and mashing, 100 seeds across +1 to +5, the mean quality and temper each earns.
// npx tsx scripts/forgebeat-bots.ts
import { BEAT, forgeQuality, forgeTemper, newForge, stepForge, type ForgeState } from '../src/shared/forgebeat';
import { Rng } from '../src/shared/rng';

const play = (s: ForgeState, f: number[]) => { const set = new Set(f); while (!s.over) stepForge(s, set.has(s.frame)); return s; };
const r = new Rng(77);
const bots: [string, (s: ForgeState) => number[]][] = [
  ['on beat, error 0.05 s', (s) => s.blows.map((b) => Math.round((b.at + r.range(-0.05, 0.05)) * BEAT.fps))],
  ['on beat, error 0.12 s', (s) => s.blows.map((b) => Math.round((b.at + r.range(-0.12, 0.12)) * BEAT.fps))],
  ['always 0.1 s late', (s) => s.blows.map((b) => Math.round((b.at + 0.1) * BEAT.fps))],
  ['random taps', (s) => s.blows.map(() => Math.round(r.range(0, s.end) * BEAT.fps))],
  ['mashing 3 a second', (s) => Array.from({ length: Math.floor(s.end * 3) }, (_, i) => i * 20)],
];
for (const [name, mk] of bots) {
  const q: number[] = [], tp: number[] = [];
  for (let i = 0; i < 100; i++) {
    const s = play(newForge(1000 + i, 1 + (i % 5)), mk(newForge(1000 + i, 1 + (i % 5))));
    q.push(forgeQuality(s)), tp.push(forgeTemper(s));
  }
  const m = (a: number[]) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(2);
  console.log(name.padEnd(24), 'quality', m(q), 'min', Math.min(...q).toFixed(2), 'temper', m(tp));
}
