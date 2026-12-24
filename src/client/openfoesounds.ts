/**
 * The horn blower heard (sim/valehorn.ts), only in the valley: two rising notes for as long as he holds it up, and if nobody stops him an
 * answer from far off, all on one gate, so a hit that cuts him off cuts the note. He stands past where a fight is heard
 * (soundscape.ts EARSHOT), and so does a spear runner as he lowers his spear, so both carry further here.
 */
import { BLOWER, RUNNER } from '../shared/vale/foes';
import type { FightEvent } from '../sim/types';
import { horn } from './instruments';
import { burst, sfxOut } from './sfx';

/** How far (tiles) this is heard in the valley, if further than a fight is; 0: no further. */
export const carries = (ev: FightEvent): number => (ev.k === 'horn' || ev.k === 'horncut' ? BLOWER.far + 20 : ev.k === 'windup' && ev.kind === 'charge' ? RUNNER.from + 4 : 0);

/** The horns being blown: whose (by where he stands), and the gate they sound through. */
let blown: { x: number; y: number; till: number; gate: GainNode }[] = [];

/** True if it was one of these. `d`: how far off, in tiles. */
export function openSound(ev: FightEvent, d: number): boolean {
  if (ev.k !== 'horn' && ev.k !== 'horncut') return false;
  const o = sfxOut();
  if (!o) return true;
  const t = o.ac.currentTime;
  blown = blown.filter((b) => b.till > t);
  if (ev.k === 'horncut') {
    const b = blown.find((q) => Math.hypot(q.x - ev.x, q.y - ev.y) < 1);
    if (b) b.gate.gain.setTargetAtTime(0, t, 0.025), burst('bandpass', 700, 220, 3, 0.35, 0.16);
    return true;
  }
  const gate = o.ac.createGain(), till = t + BLOWER.lift + 2.2;
  gate.gain.value = Math.max(0.45, 1 - Math.max(0, d - 14) / 50);
  gate.connect(o.out);
  horn(o.ac, gate, t, 43, BLOWER.lift * 0.45, 3.6), horn(o.ac, gate, t + BLOWER.lift * 0.48, 50, BLOWER.lift * 0.5, 4.2);
  // The camp's answer, low and a long way off.
  horn(o.ac, gate, t + BLOWER.lift + 0.45, 38, 1.1, 1.5);
  blown.push({ x: ev.x, y: ev.y, till, gate });
  return true;
}
