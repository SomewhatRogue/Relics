/**
 * Words landing on one body in the same moment (a pounce's RUPTURE, its BACKSTAB, the blow's number, SHRUGS IT
 * OFF) stacked neatly upward with a gap, instead of piled on one spot where none can be read: the payoff word
 * nearest the body, then the damage (numbers that land together added into one: a 22 and a 100 drawn over each
 * other read as "1,000"), then any minor call, drawn small. Words to be read (saylines.ts) stack their own way.
 * Drawing only.
 */
import { lineHeight } from './pixfont';
import { READ_LIFE } from './saylines';

/** A word up over the floor, as fx.ts keeps it. */
export interface StackText {
  x: number; y: number; s: string; col: string; life: number; max: number; rise?: number; lines: string[];
  /** Drawn in the small 3x5 capitals (a minor call under a payoff). */
  small?: boolean;
  /** How far its top sits above the stack's lowest word (pixels). */
  off?: number;
}

/** Words said this soon after another on the same body join its stack (seconds). */
export const STACK_WINDOW = 0.25;
/** The same body: words said this close across (pixels; one event's words share its x) and up or down. */
const NEAR_X = 4, NEAR_Y = 48;
/** Pixels between one word and the next above it. */
const GAP = 2;
/** The small capitals' line: 5 tall with an outline pixel each side. */
const SMALL_H = 7;

/** The payoff words: what the move was for, the biggest first. Nearest the body, at full size. */
const PAYOFF = ['RUPTURE', 'SKEWERED', 'PERFECT', 'BACKSTAB', 'AMBUSH', 'COUNTER', 'GUARD BREAK', 'LAST SECOND', 'CRIT'];
const isNumber = (s: string) => /^\d+$/.test(s);
/** 3 and up a payoff (the bigger, the higher), 2 a number, 1 any other call. */
export const rankOf = (s: string): number => (PAYOFF.includes(s) ? 4 - PAYOFF.indexOf(s) / PAYOFF.length : isNumber(s) ? 2 : 1);

const height = (t: StackText) => t.lines.length * (t.small ? SMALL_H : lineHeight());
const bottomOf = (t: StackText) => t.y + (t.off ?? 0);

/** Fit `t` among the words just said on its body; false if it was merged into one of them (don't keep it). */
export function stack(texts: StackText[], t: StackText): boolean {
  const near = texts.filter((o) => o.max < READ_LIFE && o.max - o.life <= STACK_WINDOW && Math.abs(o.x - t.x) <= NEAR_X && Math.abs(bottomOf(o) - t.y) <= NEAR_Y);
  if (!near.length) return true;
  // Damage landing together reads as one number; a call said twice, once.
  const num = isNumber(t.s) ? near.find((o) => isNumber(o.s)) : undefined;
  if (num) return (num.s = String(Number(num.s) + Number(t.s))), (num.lines = [num.s]), (num.life = num.max), false;
  if (near.some((o) => o.s === t.s)) return false;
  const group = [...near, t].sort((a, b) => rankOf(b.s) - rankOf(a.s) || (b.max - b.life) - (a.max - a.life));
  const top = Math.max(...group.map((g) => rankOf(g.s)));
  const bottom = Math.max(t.y, ...near.map(bottomOf)), x = near[0].x, rise = near[0].rise;
  let y = bottom;
  group.forEach((g, i) => {
    g.small = top > 1 && rankOf(g.s) === 1;
    if (i) y -= height(g) + GAP;
    Object.assign(g, { x, y, rise, off: bottom - y });
  });
  return true;
}
