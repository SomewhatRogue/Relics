/**
 * Old Merren, who puts an element on a weapon for five jobs (docs/design/element-augments.md; Kyle, 2026-11-24).
 * He stands inside the tower, on the left (Kyle, 2026-12-08); no line calls him a mage or says what he is to Vell, and
 * none speaks of the church. His panel is client/merrenui.ts. Lines through the lore keeper and the line editor.
 */
import type { EdgeEl } from '../shared/edges';

export const MERRENW = {
  /** The word sent after a hero at level 5 (shown as a toast when the errand is given). */
  runner: "Old Merren wants you up at the tower, he's on the left as you go in. He says bring whatever you hit things with, and he'll put fire on it, or frost, or storm.",
  /** The goal line. */
  goal: 'SEE OLD MERREN IN THE TOWER',
  goalLong: 'See Old Merren in the tower, on the left as you go in',
  pin: 'OLD MERREN',
  greeting: "Give it here. I've been at this since before your mother was born, and I can make it burn, chill or shock whatever you hit, for five jobs, and then it wears off. The first of each I'll do for nothing, to see if you come back.",
  greetingGame: 'Fire, frost or storm on your weapon for 5 jobs. Your first of each is free.',
  mage: "No, not you. Whatever I put on that thing of yours, your own magic would burn it off again before you were out of the door, so keep your coin. It's Vell you want, and he's only over there, pretending he can't hear us.",
  young: "Not yet. Come back when you've a few more jobs behind you, my work's wasted on anyone still finding out which end to hold.",
  youngGame: 'From level 5.',
  replace: (old: EdgeEl) => `There's still ${old} on this, and it'll only take the one, so the ${old} comes off and you'll not get it back. You sure?`,
  yes: 'YES, CHANGE IT',
  no: 'NO, KEEP IT',
  done: "There. That'll see you through five jobs, and then you know where I am.",
  // (No sum said: it goes by the grade, 5s to 15s. Kyle, 2026-11-25.)
  shortCoin: "You're short, and I don't haggle, I'm too old to enjoy it.",
  shortCoal: "Fire wants a sack of charcoal, and I've none. The woman at the Charcoal Hut sells it, out the North Gate on the north fields, and you can tell her it's for me, but she'll still charge you.",
  close: 'CLOSE',
  /** The button names. */
  el: { fire: 'FIRE', frost: 'FROST', storm: 'STORM' } as Record<EdgeEl, string>,
  free: 'FREE',
  strong: 'STRONG',
  fierce: 'FIERCE',
  need: (mat: string) => `You need 1 ${mat}.`,
  fierceDone: "Well now, I don't think I've had the like of this in my hands since before the siege, and you've come back with *all* your fingers on, too.",
  back: 'BACK',
  charcoal: 'CHARCOAL',
};
