/** Aiming in the low view as a phone player has it (docs/design/aiming.md, "Done when"): walked up the valley's road with nobody touching the lock, each class strikes the goblin it went for. `AIM=all` prints every kit, still and walking, and as it was before. */
import { describe, expect, it } from 'vitest';
import { CLASS_KITS, CLASS_ORDER, WEAPONS, type WeaponId } from '../src/shared/tuning';
import { share, walkUp, type Shot, type Walk } from './aimbot';

const ALL = process.env.AIM === 'all', SEEDS = ALL ? [3, 4, 5] : [3], SECS = ALL ? 120 : 70;
const play = (k: WeaponId, aim: boolean, walks: boolean, el?: string): Walk => SEEDS.map((seed) => walkUp(WEAPONS[k].cls, k, { seed, secs: SECS, aim, walks, el })).reduce((a, b) => ({ shots: [...a.shots, ...b.shots], moves: a.moves + b.moves, secs: a.secs + b.secs }));
const good = (s: Shot) => s.hit === s.meant || s.fairly;
const long = (s: Shot) => s.d >= 8;
const pc = (n: number) => (Number.isNaN(n) ? '  - ' : (n * 100).toFixed(0).padStart(3) + '%');
const row = (name: string, w: Walk) => `${name.padEnd(22)} ${String(w.shots.length).padStart(4)} shots  as expected ${pc(share(w.shots, good))}  the one meant ${pc(share(w.shots, (s) => s.hit === s.meant))}  the one ringed ${pc(share(w.shots, (s) => s.hit !== null && s.hit === s.marked))}  missed ${pc(share(w.shots, (s) => s.hit === null))}  from ${(w.shots.reduce((a, s) => a + s.d, 0) / (w.shots.length || 1)).toFixed(1)} tiles  on the run ${pc(share(w.shots, (s) => s.moving))}  past 8 tiles ${pc(share(w.shots.filter(long), good))} of ${w.shots.filter(long).length}  ring moves ${(w.moves / w.secs).toFixed(2)}/s`;

describe('walking up the valley with a thumb on the stick and one on ATTACK', () => {
  for (const cls of CLASS_ORDER) for (const k of ALL ? CLASS_KITS[cls] : CLASS_KITS[cls].slice(0, 1)) for (const el of ALL && cls === 'MAGE' ? ['fire', 'frost', 'storm'] : [undefined])
    it(`${cls} ${k} ${el ?? ''}`, () => {
      const w = play(k, true, false, el);
      console.log(row(`${k} ${el ?? ''}`, w));
      if (ALL) console.log(row(`  ${k} walking`, play(k, true, true, el)) + '\n' + row(`  ${k} before`, play(k, false, false, el)));
      expect(w.shots.length).toBeGreaterThan(8);
      // (Nine in ten is the promise, held to over all the seeds; one short walk has few shots, and the valley's packs move as it is built.)
      expect(share(w.shots, good)).toBeGreaterThanOrEqual(ALL ? 0.9 : 0.85);
      expect(w.moves / w.secs).toBeLessThan(1);
    }, 240000);
});
