// Self-play for the shift at the forge on the beat (docs/design/forge-on-the-beat.md, slice 3): bots with set
// timing errors, random taps and mashing, 100 shifts each, the mean score and the pay it earns (shiftpay.ts).
// npx tsx scripts/forgeshift-bots.ts
import { newShift, stepShift, type ShiftState } from '../src/shared/forgeshift';
import { shiftGold } from '../src/shared/shiftpay';
import { shiftSeed } from '../src/shared/shiftboard';
import { SHIFT } from '../src/shared/shifttune';
import { Rng } from '../src/shared/rng';

const play = (s: ShiftState, f: number[]) => { const set = new Set(f); while (!s.over) stepShift(s, set.has(s.frame)); return s; };
const r = new Rng(77), F = SHIFT.fps;
const bots: [string, (s: ShiftState) => number[]][] = [
  ['on beat, error 0.05 s', (s) => s.beats.blows.map((b) => Math.round((b.at + r.range(-0.05, 0.05)) * F))],
  ['on beat, error 0.12 s', (s) => s.beats.blows.map((b) => Math.round((b.at + r.range(-0.12, 0.12)) * F))],
  ['random taps', (s) => s.beats.blows.map(() => Math.round(r.range(0, SHIFT.length) * F))],
  ['mashing 3 a second', () => Array.from({ length: SHIFT.length * 3 }, (_, i) => i * 20)],
  ['never strikes', () => []],
];
const s0 = newShift(shiftSeed('bot', 0)), last = s0.pieces[s0.pieces.length - 1];
console.log(`${s0.pieces.length} pieces, ${s0.beats.blows.length} blows, ${Math.round(60 / s0.pieces[0].beat)} to ${Math.round(60 / last.beat)} a minute, last ends ${last.t1.toFixed(1)} s`);
for (const [name, mk] of bots) {
  const sc: number[] = [], gold: number[] = [], made: number[] = [];
  for (let i = 0; i < 100; i++) {
    const seed = shiftSeed('bot' + i, 0), s = play(newShift(seed), mk(newShift(seed)));
    sc.push(s.score), gold.push(shiftGold(s.score)), made.push(s.made / s.pieces.length);
  }
  const m = (a: number[]) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
  console.log('  ' + name.padEnd(24), 'score', m(sc), 'min', Math.min(...sc), 'pay', m(gold), 'min', Math.min(...gold), 'pieces done', m(made.map((x) => x * 100)) + '%');
}
