import { describe, expect, it } from 'vitest';
import { fieldsDone, giveMerren, merrenSeen, metNettle, relicDone, talkedTo, told, yardDone, backFromYard } from '../src/shared/errands';
import { forgeSeen, giveForge } from '../src/shared/forgeerrand';
import { questCount, questJob } from '../src/shared/heroquests';
import { bountyOf, handIn, postedFor, take } from '../src/shared/bounties';
import { gainXp, newProfile, xpFor, type Profile } from '../src/shared/progress';
import { CHAPTER_1, newWorld, type WorldState } from '../src/shared/story';
import { reachable, threadKey, threadOf, type Thread } from '../src/shared/thread';
import { CLASS_ORDER, type HeroClass } from '../src/shared/weapons';
import { threadLine } from '../src/client/threadline';
import { barnHunt, noteHunt } from '../src/shared/bossjobs';

const fresh = (cls: HeroClass = 'WARRIOR') => ({ ...newProfile(cls, 'T'), prologue: true });

/** Do what the thread says, as a player would (the street, the trainer, a job). */
function act(p: Profile, w: WorldState, t: Thread): void {
  const talk = () => (talkedTo(p, 'trainer', CLASS_ORDER.indexOf(p.cls)), backFromYard(p));
  if (t.id === 'errand') {
    const e = t.errand;
    if (e === 'relic') relicDone(p);
    else if (e === 'yard') yardDone(p);
    else if (e === 'fields') fieldsDone(p);
    else if (e === 'forge') forgeSeen(p);
    else if (e === 'merren') merrenSeen(p);
    else if (e === 'nettle') metNettle(p);
    else talk();
  } else if (t.id === 'job') {
    const job = questJob(p, () => ({ title: 'T', text: 'X' }));
    questCount(p, { job: job!, won: true, rescued: 4, dens: 3, haulier: t.q.id === 'q9' });
    w.rescued += 2;
  } else if (t.id === 'bounty') take(p, postedFor(w.day, p.level)[0].id, w.day);
  else if (t.id === 'bountyout') p.bounties!.find((b) => b.id === t.bounty)!.got = bountyOf(t.bounty)!.n;
  else if (t.id === 'handin') handIn(p, t.bounty);
  else if (t.id === 'vote') (w.ballots[CHAPTER_1.decision.id] ??= {})[p.id] = 'farm';
  else if (t.id === 'barn') noteHunt(p, barnHunt(w.day), true);
  else if (t.id === 'deep') p.deepBest = 1;
  else if (t.id === 'bell') w.storyDone.push(CHAPTER_1.mission.id), (w.rescued += 6);
  else if (t.id === 'dens') w.dens = 6;
  else if (t.id === 'level') gainXp(p, xpFor(t.level) - p.xp), (w.rescued += 1);
}

/** Walk a fresh hero along the thread; the steps it named, each checked reachable. */
function walk(cls: HeroClass, steps = 60, w = newWorld()): string[] {
  const p = fresh(cls), out: string[] = [];
  expect(threadOf(p, w)).toBeNull();
  told(p);
  for (let i = 0; i < steps; i++) {
    // (The street hands these over as you walk it: runner.ts.)
    giveForge(p), giveMerren(p);
    const t = threadOf(p, w)!;
    expect(reachable(t, p, w), `${threadKey(t)} at level ${p.level}`).toBe(true);
    expect(threadLine(p, w)!.what.length).toBeGreaterThan(0);
    out.push(t.id === 'errand' ? t.errand : t.id === 'job' ? t.q.id : t.id === 'level' ? `level${t.level}` : t.id);
    if (t.id === 'board') break;
    const before = threadKey(t);
    act(p, w, t);
    giveForge(p), giveMerren(p);
    // (Doing it moves the thread on: it never names the same thing twice running.)
    expect(threadKey(threadOf(p, w)), `stuck on ${before}`).not.toBe(before);
  }
  return out;
}

describe('the thread', () => {
  it('a fresh Warrior walks a sensible chain, one step at a time', () => {
    const chain = walk('WARRIOR');
    expect(chain.slice(0, 8)).toEqual(['relic', 'trainer', 'yard', 'quest', 'q1', 'back', 'forge', 'level3']);
    // Everything gets its turn: the quests in order, the land, the town's story, the Deep.
    const at = (s: string) => chain.indexOf(s);
    for (const s of ['q3', 'q4', 'q5', 'q7', 'q9', 'fields', 'fieldsback', 'bounty', 'bell', 'barn', 'vote', 'deep', 'merren']) expect(at(s), s).toBeGreaterThan(-1);
    expect(at('q3')).toBeLessThan(at('q4'));
    expect(at('q7')).toBeLessThan(at('q9'));
    expect(at('dens')).toBeLessThan(at('deep'));
    // The bell posts the Doorkeepers hunt, and the thread goes on to it (after the vote the bell opens).
    expect(at('bell')).toBeLessThan(at('barn'));
    expect(chain.slice(at('bell') + 1, at('barn')).every((s) => s === 'vote')).toBe(true);
  });

  it('the Doorkeepers hunt won is kept on the hero (only the board hunt, only a win); old saves have none', () => {
    const p = fresh(), job = barnHunt(3);
    // (A save from before it: no field at all, and it loads as not won.)
    expect(JSON.parse(JSON.stringify(p)).hunts).toBeUndefined();
    noteHunt(p, job, false);
    noteHunt(p, { ...job, id: 'd3-deep2' }, true);
    expect(p.hunts).toBeUndefined();
    noteHunt(p, job, true), noteHunt(p, job, true);
    expect(p.hunts).toEqual(['doorkeepers']);
  });

  it('every class walks to the end without pointing past a gate', () => {
    for (const cls of CLASS_ORDER) expect(walk(cls).length).toBeGreaterThan(15);
  });

  it('the Haulier waits on the grate: burn dens first', () => {
    const w = newWorld(), p = fresh();
    told(p), relicDone(p), talkedTo(p, 'trainer', 0), yardDone(p), backFromYard(p);
    gainXp(p, xpFor(9));
    p.quests = { at: 'q9', n: 0, done: ['q1', 'q3', 'q4', 'q5', 'q7'] };
    p.errands!.fields = 3, p.errands!.forge = 2, p.errands!.merren = 2, p.errands!.seen = 99, (p.bounties = []);
    const t = threadOf(p, w)!;
    expect(t.id).toBe('dens');
    w.dens = 6;
    expect(threadOf(p, w)).toMatchObject({ id: 'job' });
  });

  it("in a party each player's thread is their own", () => {
    const w = newWorld(), a = fresh(), b = fresh('RANGER');
    told(a), told(b), relicDone(b);
    expect(threadOf(a, w)).toMatchObject({ errand: 'relic' });
    expect(threadOf(b, w)).toMatchObject({ errand: 'trainer' });
  });

  it('a hero from before errands gets a thread too, never nothing', () => {
    const p = { ...newProfile('MAGE', 'O'), errands: undefined, quests: undefined, level: 4 } as unknown as Profile;
    expect(threadOf(p, newWorld())).not.toBeNull();
  });
});
