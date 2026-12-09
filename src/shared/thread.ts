/**
 * The thread (docs/design/teeth.md item 6; Kyle, 2026-12-08: "quest lines that help you uncover what to do next"):
 * the single next thing worth doing for this hero, from their own progress and the town's. One line in town and on the
 * land (client/threadline.ts). Pure: it reads the profile and the world, never changes them. In a party each player's
 * screen asks with their own profile, so each thread is their own.
 *
 * The priority, first that applies wins:
 *  1. `back`: a quest done that your trainer wants to hear of (their word opens what's next).
 *  2. A done bounty: hand it in and get paid.
 *  3. The first chain, in order: `relic` (the church), `trainer`, `yard`.
 *  4. The trainer's handover: `quest` (a quest, or the word on the north fields), then `skill`.
 *  5. Small town errands, a walk away: `forge`, `merren`, `nettle`, `church`, `under`.
 *  6. The north fields: `fields` (out to the Field Barn), then `fieldsback`.
 *  7. `job`: the quest in hand (the Haulier's, in the Deep, waits on the grate: `dens` instead while it's shut).
 *  8. A held bounty not yet done: out the gate to finish it.
 *  9. `bounty`: the first bounty, once the trainer has heard of the north fields and none was ever handed in.
 * 10. `vote`: the council is open and this device hasn't voted.
 * 11. `barn`: from level 3, once the bell has rung, the Doorkeepers hunt it posts, till you've won it (profile
 *     `hunts`). Chapter 1's last fight and on the board in town, so the bell chains straight into it; before the
 *     Deep, which wants a ladder and a higher level.
 * 12. `deep`: the Deep is open to you and the grate is open, and you've never been down.
 * 13. `bell`: from level 3, Barrowby's Bell while it hasn't rung (it tops the board).
 * 14. `dens`: the Deep is yours by level or quest but the grate is shut (the town's dens open it).
 * 15. `level`: the board, toward the next level where your trainer has a quest or a skill.
 * 16. `board`: the board.
 * Before the runner has come there is no thread (the runner is the next thing, and comes by itself).
 */
import { openErrands, runnerDue, type ErrandId } from './errands.js';
import { questHeld, QUESTS, type QuestDef } from './heroquests.js';
import { bountyOf, held, isDone } from './bounties.js';
import { canGoOut } from './gatefieldsquest.js';
import { CHAPTER_1, councilOpen, type WorldState } from './story.js';
import { workDone, workProgress, WORKS } from './works.js';
import { DEEP_GATE } from './deepgate.js';
import { barnPosted } from './bossjobs.js';
import { SKILL_CHOICES } from './magic.js';
import { knowsSkill, skillStep } from './skillteach.js';
import type { Profile } from './progress.js';

/** Errands the thread names, in its order (3 to 7 above). `job` comes last: it's a trip. */
const ERRAND_ORDER: ErrandId[] = ['relic', 'trainer', 'yard', 'quest', 'skill', 'forge', 'merren', 'nettle', 'church', 'under', 'fields', 'fieldsback'];

export type Thread =
  | { id: 'errand'; errand: ErrandId }
  | { id: 'job'; q: QuestDef; n: number }
  | { id: 'handin' | 'bountyout'; bounty: string; got: number; need: number }
  | { id: 'bounty' | 'vote' | 'barn' | 'deep' | 'bell' | 'board' }
  | { id: 'dens'; have: number; need: number }
  | { id: 'level'; level: number; why: 'quest' | 'skill' };

export interface ThreadOpts { /** This device's voice at the council (shared/story.ts ballots). */ voter?: string }

/** The grate behind the Rat is open (the town's sewers work). */
export const grateOpen = (w: WorldState): boolean => workDone(w, 'sewers');
/** This hero may go down by level or their level 7 quest (Cobb's weekly word aside: a word is lent, not earned). */
export const deepYours = (p: Profile): boolean => p.level >= DEEP_GATE.level || !!p.quests?.done.includes('q7');

/** The Doorkeepers hunt is the next step: the bell has rung, the hunt is up, this hero hasn't won it. */
const barnDue = (p: Profile, w: WorldState): boolean =>
  p.level >= 3 && w.storyDone.includes(CHAPTER_1.mission.id) && barnPosted(w) && !p.hunts?.includes('doorkeepers');

/** The next level above this hero's where the trainer has something: a quest, or a class skill. */
export function nextLevel(p: Profile): { level: number; why: 'quest' | 'skill' } | null {
  const done = p.quests?.done ?? [];
  const q = QUESTS.filter((x) => x.level > p.level && !done.includes(x.id)).map((x) => x.level);
  const s = SKILL_CHOICES[p.cls].filter((r) => !knowsSkill(p, r)).map((r) => skillStep(p, r).level).filter((l) => l > p.level);
  const lq = q.length ? Math.min(...q) : Infinity, ls = s.length ? Math.min(...s) : Infinity;
  if (lq === Infinity && ls === Infinity) return null;
  // (A tie says the skill: the trainer's word after the first job names it.)
  return lq < ls ? { level: lq, why: 'quest' } : { level: ls, why: 'skill' };
}

/** The thread for this hero now (null: before the runner). */
export function threadOf(p: Profile, w: WorldState, o: ThreadOpts = {}): Thread | null {
  if (runnerDue(p)) return null;
  const open = openErrands(p), bounties = held(p);
  if (open.includes('back')) return { id: 'errand', errand: 'back' };
  const done = bounties.find(isDone);
  if (done) return { id: 'handin', bounty: done.id, got: done.got, need: bountyOf(done.id)!.n };
  const errand = ERRAND_ORDER.find((id) => open.includes(id));
  if (errand) return { id: 'errand', errand };
  const h = questHeld(p);
  // (The Haulier is found in the Deep, behind the grate: while it's shut the dens come first.)
  const dens = { id: 'dens' as const, have: Math.min(workProgress(w, 'sewers'), WORKS.sewers.need), need: WORKS.sewers.need };
  if (h) return h.q.id === 'q9' && !grateOpen(w) ? dens : { id: 'job', q: h.q, n: h.n };
  const out = bounties.find((b) => !isDone(b));
  if (out && canGoOut(p.level)) return { id: 'bountyout', bounty: out.id, got: out.got, need: bountyOf(out.id)!.n };
  if (p.errands?.fields === 3 && !bounties.length && !p.stats?.bounties && canGoOut(p.level)) return { id: 'bounty' };
  if (councilOpen(w) && !(o.voter && w.ballots[CHAPTER_1.decision.id]?.[o.voter]) && !w.ballots[CHAPTER_1.decision.id]?.[p.id]) return { id: 'vote' };
  if (barnDue(p, w)) return { id: 'barn' };
  if (deepYours(p) && grateOpen(w) && !(p.deepBest && p.deepBest > 0)) return { id: 'deep' };
  if (p.level >= 3 && !w.storyDone.includes(CHAPTER_1.mission.id)) return { id: 'bell' };
  if (deepYours(p) && !grateOpen(w)) return dens;
  const next = nextLevel(p);
  return next ? { id: 'level', ...next } : { id: 'board' };
}

/** Can a hero do what this thread says, now? (Tests: no step ever points past a gate.) Everything in town is. */
export function reachable(t: Thread, p: Profile, w: WorldState): boolean {
  if (t.id === 'deep') return deepYours(p) && grateOpen(w);
  if (t.id === 'job' && t.q.id === 'q9') return grateOpen(w) && deepYours(p);
  if (t.id === 'bountyout' || t.id === 'bounty') return canGoOut(p.level);
  if (t.id === 'vote') return councilOpen(w);
  if (t.id === 'barn') return barnPosted(w);
  if (t.id === 'bell') return !w.storyDone.includes(CHAPTER_1.mission.id);
  if (t.id === 'errand' && t.errand === 'fields') return canGoOut(p.level);
  return true;
}

/** A stable key for a thread (the banner calls it out when it changes). */
export const threadKey = (t: Thread | null): string => (t ? JSON.stringify(t, (k, v) => (k === 'q' ? v.id : v)) : '');
