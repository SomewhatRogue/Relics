/** The forge errand (shared/forgeerrand.ts): given once after the first job, ended by Halvard's panel, never to a +1 weapon. */
import { describe, expect, it } from 'vitest';
import { newProfile } from '../src/shared/progress';
import { errandWho, fitErrands, openErrands, relicDone, talkedTo, told, yardDone } from '../src/shared/errands';
import { forgeDue, forgeSeen, giveForge } from '../src/shared/forgeerrand';
import { questCount } from '../src/shared/heroquests';
import { rollGear } from '../src/shared/gear';
import { Rng } from '../src/shared/rng';
import { ERRANDW } from '../src/client/errandwords';
import { CLASS_ORDER } from '../src/shared/weapons';

/** A hero through the first chain (church, trainer, yard, back to the trainer) with the board's first job in hand. */
function early(cls: Parameters<typeof newProfile>[0] = 'WARRIOR') {
  const p = { ...newProfile(cls, 'T'), prologue: true };
  told(p), relicDone(p), talkedTo(p, 'trainer', CLASS_ORDER.indexOf(cls)), yardDone(p), talkedTo(p, 'trainer', CLASS_ORDER.indexOf(cls));
  return p;
}
/** The first job won (the quest counts it, the trainer is told, as shared/heroquests.ts does). */
const wonFirstJob = (p: ReturnType<typeof early>) => {
  questCount(p, { job: { place: { name: 'Lowfurrow Fields', region: 'Barrowfields' }, objective: 'rescue' } as never, won: true, rescued: 1, dens: 0 });
  talkedTo(p, 'trainer', CLASS_ORDER.indexOf(p.cls));
};

describe('the errand to Halvard', () => {
  it('waits for the first job and the trainer hearing of it, then is given once and ends at his panel', () => {
    const p = early();
    expect(forgeDue(p)).toBe(false);
    wonFirstJob(p);
    expect(forgeDue(p)).toBe(true);
    expect(giveForge(p)).toBe(true);
    expect(openErrands(p)).toContain('forge');
    expect(errandWho(p, 'forge')).toEqual({ door: 'forge', talk: 'smith' });
    expect(ERRANDW.pin.forge).toBeTruthy();
    expect(ERRANDW.todo('forge', p.cls)).toBeTruthy();
    expect(giveForge(p)).toBe(false);
    // A reload keeps it.
    expect(openErrands({ ...p, errands: fitErrands(JSON.parse(JSON.stringify(p.errands)), p.level) })).toContain('forge');
    expect(forgeSeen(p)).toBe(true);
    expect(openErrands(p)).not.toContain('forge');
    expect(giveForge(p)).toBe(false);
    expect(forgeSeen(p)).toBe(false);
  });

  it('is given to every class, a Mage too (Halvard upgrades a wand and a staff alike)', () => {
    for (const cls of ['WARRIOR', 'RANGER', 'ROGUE', 'MAGE', 'HEALER'] as const) {
      const p = early(cls);
      wonFirstJob(p);
      expect(giveForge(p), cls).toBe(true);
    }
  });

  it('never nags a hero whose weapon is +1 or more, and goes away once it is', () => {
    const p = early('RANGER');
    wonFirstJob(p);
    p.arms[p.weapon] = { ...rollGear(new Rng(3), 'RANGER', 'plain', 'weapon', p.weapon), level: 1 };
    expect(forgeDue(p)).toBe(false);
    expect(giveForge(p)).toBe(false);
    // Given while plain, then struck: the errand drops off the goal line.
    p.arms[p.weapon] = { ...p.arms[p.weapon]!, level: 0 };
    expect(giveForge(p)).toBe(true);
    expect(openErrands(p)).toContain('forge');
    p.arms[p.weapon] = { ...p.arms[p.weapon]!, level: 1 };
    expect(openErrands(p)).not.toContain('forge');
  });
});
