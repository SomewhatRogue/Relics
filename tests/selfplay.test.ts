/** The self-play tool (docs/selfplay.md): a seeded run gives a whole report, the same every time; the kit's new moves get used. */
import { describe, expect, it } from 'vitest';
import { playOnce } from '../scripts/selfplayrun';
import { scenarioOf, BOSSES } from '../src/sim/bot/scenarios';

const opts = { scenario: 'doorkeepers', party: 1, level: 1, seed: 1, most: 240, undying: true };

describe('self-play', () => {
  it('a seeded Doorkeepers run returns a full report, and the same one twice', () => {
    const a = playOnce('WARRIOR', { ...opts }), b = playOnce('WARRIOR', { ...opts });
    expect(a).toEqual(b);
    expect(a).toMatchObject({ scenario: 'doorkeepers', cls: 'WARRIOR', kit: 'sword', skill: 'bash', party: 1, seed: 1, undying: true });
    expect(a.how).not.toBe('');
    expect(a.secs).toBeGreaterThan(20);
    expect(a.met.bosses.sort()).toEqual(['HASP', 'LATCH']);
    // The fight was a fight: blows both ways, laid at the pair's own moves, and those moves timed.
    expect(a.dealt.total).toBeGreaterThan(300);
    expect(a.dealt.taps).toBeGreaterThan(0);
    expect(a.taken.total).toBeGreaterThan(0);
    expect(Object.keys(a.taken.by).some((k) => /^(LATCH|HASP) /.test(k))).toBe(true);
    expect(Object.keys(a.moves).length).toBeGreaterThan(3);
    for (const m of Object.values(a.moves)) expect(m.n > 0 && m.secs > 0).toBe(true);
    expect(a.blocked).toBeGreaterThan(0);
    expect(a.skills.bash).toBeGreaterThan(0);
  });

  it('the bot uses the LEAP, the COUNTER stance and the claws', () => {
    const leap = playOnce('WARRIOR', { ...opts, skill: 'horn', most: 90 });
    expect(leap.skills.horn).toBeGreaterThan(1);
    expect(leap.dealt.skill).toBeGreaterThan(0);
    const counter = playOnce('WARRIOR', { ...opts, skill: 'stamp', most: 90 });
    expect(counter.skills.stamp).toBeGreaterThan(1);
    expect(counter.countered).toBeGreaterThan(0);
    const claws = playOnce('ROGUE', { ...opts, kit: 'rapier', most: 90 });
    expect(claws.dealt.bleed).toBeGreaterThan(0);
    expect(claws.dealt.held).toBeGreaterThan(0);
    expect(claws.dodged).toBeGreaterThan(0);
  });

  it('every boss has a scenario, and a wrong kit or name says so', () => {
    for (const b of BOSSES) expect(scenarioOf(b, 1).ends).toBe('boss');
    expect(scenarioOf('haulier', 1).job.arena).toBe('haulier');
    expect(scenarioOf('listener', 1).job.arena).toBe('listener');
    expect(scenarioOf('leechman', 1).job.arena).toBe('leechman');
    expect(() => scenarioOf('nowhere')).toThrow(/no scenario/);
    expect(() => playOnce('WARRIOR', { ...opts, kit: 'rapier' })).toThrow(/not a WARRIOR kit/);
  });

  it('a short board job is played room by room', () => {
    const r = playOnce('ROGUE', { ...opts, scenario: 'job:short', kit: 'rapier', most: 300 });
    expect(r.rooms).toBe(2);
    expect(Object.values(r.kills).reduce((a, b) => a + b, 0)).toBeGreaterThan(5);
  });
});
