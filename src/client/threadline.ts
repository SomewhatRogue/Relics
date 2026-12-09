/**
 * The thread's line (shared/thread.ts): the single next thing and why, as the goal line's folded line in town and on
 * the land (main.ts), and as a row in the open banner when no errand rows are up. Words: threadwords.ts.
 */
import { questHeld } from '../shared/heroquests';
import { fieldsDue } from '../shared/errands';
import type { Profile } from '../shared/progress';
import type { WorldState } from '../shared/story';
import { threadKey, threadOf, type Thread } from '../shared/thread';
import { TRAINERS } from '../shared/town';
import { BOUNTYW } from './bountywords';
import { ERRANDW } from './errandwords';
import { QUESTW } from './questwords';
import { THREADW } from './threadwords';

export interface ThreadLine { what: string; why: string; key: string }

const title = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

/** What and why for a thread. */
export function threadWords(p: Profile, t: Thread): { what: string; why: string } {
  const W = THREADW;
  switch (t.id) {
    case 'errand': {
      const h = questHeld(p);
      const why = t.errand === 'quest' && fieldsDue(p) && !h ? W.fieldsWord : W.why[t.errand];
      const what = t.errand === 'quest' ? `${QUESTW.due}: SEE ${TRAINERS[p.cls].name}` : t.errand === 'back' ? ERRANDW.small('trainer', p.cls) : ERRANDW.small(t.errand, p.cls);
      return { what, why };
    }
    case 'job': return { what: QUESTW.small(t.q, t.n), why: t.q.opens ? W.opens[t.q.opens] : W.why.job };
    case 'handin': return { what: W.handIn(BOUNTYW.title[t.bounty] ?? ''), why: W.handWhy };
    case 'bountyout': return { what: W.bountyOut((BOUNTYW.title[t.bounty] ?? '').replace('THE ', ''), t.got, t.need), why: W.bountyOutWhy };
    case 'bounty': return { what: W.bounty, why: W.bountyWhy };
    case 'vote': return { what: W.vote, why: W.voteWhy };
    case 'barn': return { what: W.barn, why: W.barnWhy };
    case 'deep': return { what: W.deep, why: W.deepWhy };
    case 'bell': return { what: W.bell, why: W.bellWhy };
    case 'dens': return { what: W.dens(t.have, t.need), why: W.densWhy };
    case 'level': return { what: W.board, why: W.levelWhy(t.level, title(TRAINERS[p.cls].name), t.why) };
    default: return { what: W.board, why: W.boardWhy };
  }
}

/** This player's thread line (null: none yet). `voter`: this device's council voice. */
export function threadLine(p: Profile, w: WorldState, voter?: string): ThreadLine | null {
  const t = threadOf(p, w, { voter });
  return t ? { ...threadWords(p, t), key: threadKey(t) } : null;
}

/** The folded line's html: the what, and the why under it, small. */
export const threadHtml = (l: ThreadLine): string => `<span class="ln thread"><em>${l.what}</em>${l.why ? `<i>${l.why}</i>` : ''}</span>`;
