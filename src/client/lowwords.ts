/**
 * Quick words and damage numbers in the low view (lowview.ts). Seen from behind your hero every foe stands in line up the picture,
 * so words said one after another piled up unreadable over the strike and the foe (FROZEN on CHILLED on INTERRUPTED). Here a body
 * has one word at a time, the one that matters most, and one number, blows landing together added up; both follow it, sized by how
 * big it is drawn, and gone once they would be bigger than it is. The sums only; lowwordsdraw.ts draws. Never the fight.
 */
import { READ_LIFE } from './saylines';
import type { StackText } from './saystack';

export interface LowText extends StackText {
  /** Where it was said (tiles), and whose it is ('e:12', 'h:abc'), if anybody's. */
  on?: { x: number; y: number }; who?: string;
  /** A number: how long it has been adding up (seconds). */
  run?: number;
}
export interface Body { key: string; x: number; y: number }

/** `body`: a word said this near somebody is theirs (tiles). `join`: blows this close together are one number, for `most` seconds in all. `hold`: a word that matters less waits this long for the one that is up. */
export const LOWWORD = { body: 1.2, join: 0.3, most: 0.9, hold: 0.5 };

/** What matters most, first: what has become of it (that says what to do next); how the blow was a good one; that it did not take. Any other call comes after these, and what a spell cost you last. */
const ORDER = [
  ['FROZEN', 'STUNNED', 'PINNED', 'NETTED', 'BLINDED', 'GUARD BREAK', 'ARMOR BROKEN', 'SHATTER', 'GRABBED', 'CHAINED', 'DOWN', 'OUT', 'UP'],
  ['RUPTURE', 'SKEWERED', 'BACKSTAB', 'AMBUSH', 'COUNTER', 'PERFECT', 'LAST SECOND', 'CRIT', 'INTERRUPTED'],
  ['SHRUGS IT OFF', 'RESIST', 'BLOCKED', 'BLOCK', 'MISSED', 'OUT OF REACH', 'WINDED'],
];
const isNumber = (s: string) => /^\d+$/.test(s);
export function matters(s: string): number {
  const i = ORDER.findIndex((q) => q.includes(s));
  return i >= 0 ? 4 - i : /^-\d/.test(s) ? 0 : 1;
}

export function whoseIs(on: { x: number; y: number }, bodies: readonly Body[]): string | undefined {
  let best: string | undefined, bd = LOWWORD.body;
  for (const b of bodies) { const d = Math.hypot(b.x - on.x, b.y - on.y); if (d < bd) (bd = d), (best = b.key); }
  return best;
}
const same = (a: LowText, b: LowText) => (a.who || b.who ? a.who === b.who : !!a.on && !!b.on && Math.hypot(a.on.x - b.on.x, a.on.y - b.on.y) < 1);
const age = (t: LowText) => t.max - t.life;

/** Fit a quick word among those up: true to show it, whatever it takes the place of taken out of `texts`; false if it was added to a number, or what is up matters more. */
export function fitLow(texts: LowText[], t: LowText): boolean {
  const num = isNumber(t.s), i = texts.findIndex((o) => o.max < READ_LIFE && isNumber(o.s) === num && same(o, t)), o = texts[i];
  if (!o) return true;
  if (num && age(o) <= LOWWORD.join && (o.run ?? 0) + age(o) <= LOWWORD.most) {
    (o.run = (o.run ?? 0) + age(o)), (o.s = String(Number(o.s) + Number(t.s))), (o.lines = [o.s]), (o.col = t.col), (o.life = o.max);
    return false;
  }
  if (!num && matters(t.s) < matters(o.s) && age(o) < LOWWORD.hold) return false;
  return texts.splice(i, 1), true;
}

/** The ways a word can be drawn, biggest first: `cap` its capitals' height and `k` the size of its pixels, both in the world's own fine pixels. */
export const SIZES = [{ face: 'worn', cap: 10, k: 2 }, { face: 'small', cap: 10, k: 2 }, { face: 'tall', cap: 7, k: 1 }, { face: 'small', cap: 5, k: 1 }] as const;
/** The size for a word over a body drawn `tall`: `wide` its width in each of SIZES. The first that is a quarter of the body high at most, and not much wider than it is tall; -1 for none: the word would hide who it is about. */
export function sizeFor(wide: readonly number[], tall: number): number {
  return SIZES.findIndex((z, i) => z.cap <= tall * 0.26 && wide[i] <= tall * (i < 2 ? 1.35 : 1.1));
}
