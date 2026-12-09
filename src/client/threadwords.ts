/**
 * The thread's words (shared/thread.ts): what to do, in the goal line's capitals, and why, short and plain. The errands
 * keep their own words (errandwords.ts, questwords.ts); these are the why under them, and the steps that fill the gaps.
 * Checked by the lore keeper (2026-12-08). The game's word is gold, never coin; it says recharge, never fill.
 */
import type { ErrandId } from '../shared/errands';
import type { Gate } from '../shared/heroquests';

export const THREADW = {
  /** Why, under each errand's own line ('' where its line already says it). */
  why: {
    relic: "Isolde's first recharge is free",
    trainer: 'They have work for you',
    yard: 'Try your new weapon',
    quest: 'They have a quest for you',
    skill: 'A new skill is ready',
    back: 'They want to hear how it went',
    fields: 'See the land outside the walls',
    fieldsback: 'They want to hear how it went',
    forge: '',
    merren: 'He can put an element on your weapon',
    nettle: 'He buys hungry gear',
    church: 'About your hungry gear',
    under: 'Someone under the church has a word',
    job: 'Finish what your quest asked',
  } as Record<ErrandId, string>,
  /** The trainer's word on the north fields, not a quest (shared/errands.ts fieldsDue). */
  fieldsWord: 'They have a word for you',
  /** A quest's why: what it opens. */
  opens: { hangman: "It opens Hangman's Wood", exped: 'It opens the long trips', deep: 'It opens the Deep', opencut: 'It opens the Open Cut' } as Record<Gate, string>,
  handIn: (title: string) => `HAND IN ${title} AT THE NORTH GATE`,
  handWhy: 'Done. Collect your gold',
  bountyOut: (title: string, got: number, need: number) => `${title} ${got} OF ${need}: OUT THE NORTH GATE`,
  bountyOutWhy: 'Finish your bounty',
  bounty: 'TAKE A BOUNTY AT THE NORTH GATE',
  bountyWhy: 'Gold and XP out on the land',
  vote: 'VOTE AT THE COUNCIL TABLE',
  voteWhy: 'The town decides the north fields',
  barn: 'HUNT THE DOORKEEPERS FROM THE BOARD',
  barnWhy: 'They sit in the great barn at Lowfurrow Fields',
  deep: "GO DOWN COBB'S LADDER INTO THE DEEP",
  deepWhy: 'It is open to you now',
  bell: "TAKE BARROWBY'S BELL FROM THE BOARD",
  bellWhy: "The town's story goes on from it",
  dens: (have: number, need: number) => `BURN DENS ON JOBS: ${have} OF ${need}`,
  densWhy: 'They open the sewer grate to the Deep',
  board: 'TAKE JOBS FROM THE BOARD',
  levelWhy: (level: number, trainer: string, why: 'quest' | 'skill') => `At level ${level}, ${trainer} has ${why === 'quest' ? 'a quest' : 'a new skill'} for you`,
  boardWhy: 'Gold, XP and people brought home',
};
