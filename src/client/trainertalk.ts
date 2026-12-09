/**
 * What a trainer says about the news they were sent for (Kyle, 2026-12-08: "you get a quest to talk to a trainer and
 * the trainer doesn't actually say something"). A new skill open (by level, or the Deep's) ticks off the `skill`
 * errand the moment you talk to them (shared/errands.ts talkedTo), so it has to be said then: first, a line, with
 * the training a button away. Words: errandwords.ts.
 */
import { openErrands, openSkillLevel } from '../shared/errands';
import type { Profile } from '../shared/progress';
import { ERRANDW } from './errandwords';

export type News = 'skill' | 'deep' | null;

/** The skill news waiting for this hero at their trainer (read before talking: talking clears it). */
export function newsOf(p: Profile): News {
  if (!openErrands(p).includes('skill')) return null;
  return openSkillLevel(p) > (p.errands?.seen ?? 0) ? 'skill' : 'deep';
}

/** The trainer's line for it ('' for none). */
export const newsLine = (n: News, p: Profile): string => (n === 'skill' ? ERRANDW.skillNews[p.cls] : n === 'deep' ? ERRANDW.deepNews[p.cls] ?? ERRANDW.skillNews[p.cls] : '');
