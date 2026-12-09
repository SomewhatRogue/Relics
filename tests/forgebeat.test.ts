/**
 * The forge on the beat (shared/forgebeat.ts): Halvard calls, you answer; each blow judged against its own
 * time; a rest or hammering away is cold; the quench is clean on time and only fair otherwise; the temper
 * comes from the quality exactly as the three strikes' did. Self-play: a striker on the beat with a set
 * error clears it, one striking at random does poorly.
 */
import { describe, expect, it } from 'vitest';
import { BEAT, cues, forgeQuality, forgeTemper, newForge, partDone, phraseAt, stepForge, type ForgeState } from '../src/shared/forgebeat';
import { STRIKE, temperFor } from '../src/shared/forgestrike';
import { TEMPER } from '../src/shared/gear';
import { Rng } from '../src/shared/rng';
import { seedOf } from '../src/shared/fishing';

/** Play it through, striking on the frames given. */
function play(s: ForgeState, at: (s: ForgeState) => number[]): ForgeState {
  const frames = new Set(at(s));
  while (!s.over) stepForge(s, frames.has(s.frame));
  return s;
}
/** Every blow, `err` seconds off (each blow's own error drawn from +-err when `jitter`). */
const onBeat = (err: number, jitter = false, r = new Rng(9)) => (s: ForgeState) =>
  s.blows.map((b) => Math.round((b.at + (jitter ? r.range(-err, err) : err)) * BEAT.fps));
/** Taps at random through the whole thing, about as many as the blows owed. */
const random = (r: Rng) => (s: ForgeState) => s.blows.map(() => Math.round(r.range(0, s.end) * BEAT.fps));

describe('the forge on the beat', () => {
  it('a count-in, then each part a call and an answer of the same pattern; the quench calls no taps', () => {
    const s = newForge(11);
    expect(s.parts).toEqual(['draw', 'shape', 'edge', 'point', 'quench']);
    expect(s.phrases).toHaveLength(10);
    expect(s.phrases[0].t0).toBeCloseTo(s.start + 4 * s.beat, 9);
    for (let i = 0; i < 10; i += 2) {
      const [c, a] = [s.phrases[i], s.phrases[i + 1]];
      expect(c.call && !a.call).toBe(true);
      expect(a.t0).toBeCloseTo(c.t1, 9);
      if (s.parts[c.part] !== 'quench') expect(c.hits).toEqual(a.hits);
    }
    expect(s.phrases[8].hits).toEqual([]);
    expect(s.beat).toBeCloseTo(60 / 84, 9);
    expect(newForge(11, 3).beat).toBeLessThan(s.beat);
    // About 35 to 40 seconds at +1.
    expect(s.end).toBeGreaterThan(30);
    expect(s.end).toBeLessThan(42);
    // The bellows on every beat, Halvard's taps on the calls.
    const cs = cues(s);
    expect(cs.filter((c) => c.k === 'tap')).toHaveLength(s.blows.length - 1);
    expect(cs.filter((c) => c.k === 'strong')).toHaveLength(13);
    expect(phraseAt(s, s.phrases[3].t0 + 0.01)).toBe(s.phrases[3]);
  });

  it('the same seed deals the same patterns; another seed may not', () => {
    expect(newForge(5).blows).toEqual(newForge(5).blows);
    const pats = new Set(Array.from({ length: 30 }, (_, i) => JSON.stringify(newForge(seedOf('h:forge', i)).phrases.map((p) => p.hits))));
    expect(pats.size).toBeGreaterThan(3);
  });

  it('marks each blow by how near its time: clean, fair, cold; unstruck blows go cold', () => {
    expect(play(newForge(3), onBeat(0)).blows.every((b) => b.mark === 'clean')).toBe(true);
    expect(forgeQuality(play(newForge(3), onBeat(0)))).toBe(1);
    const fair = play(newForge(3), onBeat(0.12));
    expect(fair.blows.filter((b) => s3q(b.part)).every((b) => b.mark === 'fair')).toBe(true);
    const none = play(newForge(3), () => []);
    expect(none.blows.every((b) => b.mark === 'cold')).toBe(true);
    expect(forgeQuality(none)).toBe(0);
    function s3q(p: number) { return fair.parts[p] !== 'quench'; }
  });

  it('a blow on the rest hits the tongs: cold, and it spends a blow owed', () => {
    const s = newForge(3), a = s.phrases.find((p) => !p.call && s.parts[p.part] === 'shape')!;
    const rest = [0, 2, 4, 6].find((h) => !a.hits.includes(h))!;
    const f = Math.round((a.t0 + (rest * s.beat) / 2) * BEAT.fps);
    let ev;
    while (!s.over) { stepForge(s, s.frame === f); if (s.frame === f + 1) ev = s.events.find((e) => e.k === 'strike'); }
    expect(ev).toMatchObject({ mark: 'cold', stray: true });
    expect(s.blows.filter((b) => b.part === a.part && b.struck !== undefined)).toHaveLength(1);
  });

  it('the quench: clean on time, only fair anywhere else in its bar', () => {
    const s = newForge(4), q = s.blows.find((b) => s.parts[b.part] === 'quench')!;
    const late = play(newForge(4), (x) => [Math.round((x.blows.find((b) => b.part === q.part)!.at + 0.6) * BEAT.fps)]);
    expect(late.blows.find((b) => b.part === q.part)!.mark).toBe('fair');
    expect(play(newForge(4), onBeat(0)).blows.find((b) => b.part === q.part)!.mark).toBe('clean');
  });

  it('a Warrior\'s windows are a little wider', () => {
    const f = (strong: boolean) => play(newForge(8, 1, 'blade', strong), onBeat(STRIKE.fair + 0.02)).blows.filter((b) => b.mark === 'fair').length;
    expect(f(true)).toBeGreaterThan(f(false));
  });

  it('the temper is the strikes\' own rule: at most TEMPER.max, none for a cold set, from the seed', () => {
    for (let i = 0; i < 40; i++) {
      const seed = seedOf('hsmith01:forge', i), best = play(newForge(seed), onBeat(0));
      expect(forgeTemper(best)).toBe(temperFor(1, seed));
      expect(forgeTemper(best)).toBeLessThanOrEqual(TEMPER.max);
      expect(forgeTemper(play(newForge(seed), () => []))).toBe(0);
      expect(forgeTemper(play(newForge(seed), onBeat(0.12)))).toBeLessThan(forgeTemper(best));
    }
  });

  it('self-play: on the beat with a set error clears it; striking at random does poorly', () => {
    const r = new Rng(77), qs = { tight: [] as number[], loose: [] as number[], random: [] as number[] };
    for (let i = 0; i < 20; i++) {
      const seed = seedOf('bot:forge', i);
      qs.tight.push(forgeQuality(play(newForge(seed, 1 + (i % 5)), onBeat(0.05, true, r))));
      qs.loose.push(forgeQuality(play(newForge(seed, 1 + (i % 5)), onBeat(0.12, true, r))));
      qs.random.push(forgeQuality(play(newForge(seed, 1 + (i % 5)), random(r))));
    }
    const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    console.log('forge on the beat, mean quality: within 0.05 s', mean(qs.tight).toFixed(2), 'within 0.12 s', mean(qs.loose).toFixed(2), 'random', mean(qs.random).toFixed(2));
    expect(Math.min(...qs.tight)).toBe(1);
    expect(mean(qs.loose)).toBeGreaterThan(0.6);
    expect(mean(qs.random)).toBeLessThan(0.25);
    expect(partDone(play(newForge(1), onBeat(0)), 0).landed).toBe(1);
  });
});
