/**
 * A shift at Halvard's anvil on the beat, drawn: the anvil's own scene (anvilview.ts: the forge, Halvard's
 * tongs, your hammer, the sparks and the strike's word), with the piece he's holding drawn as what it is and
 * taking shape as the blows land (shiftart.ts). The beat is seen as well as heard, as at the upgrade anvil
 * (beatview.ts): a row of beat marks up top filling as the bar goes by; under it Halvard's taps lighting as
 * they ring, then your blows owed as hollow marks filled by how they landed. The steel swells on each beat and
 * his hand hammer comes down on his taps. Under the row the piece's name and the streak; a finished piece's
 * points rise off the anvil, a spoiled one's word in red. `tc` is the time on the sound's clock.
 */
import { pieceBlows, type ShiftState } from '../shared/forgeshift';
import { SHIFT } from '../shared/shifttune';
import { BEAT } from '../shared/forgebeat';
import { barsOf } from '../shared/forgeladder';
import type { StrikeMark } from '../shared/forgestrike';
import { drawText, textWidth } from './pixfont';
import { AnvilView, PIECE } from './anvilview';
import { dot } from './pastimecanvas';
import { MARK_COL } from './beatview';
import { SHIFT_ART } from './shiftart';
import { SHIFTW } from './shiftwords';

export interface ShiftSay { s: string; col: string; t0: number }
export interface ShiftFx { swing: number; last: { mark: StrikeMark; t0: number } | null; tap: { t0: number; k: number } | null }

const mid = (w: string) => Math.round(60 - (textWidth(w) + 1) / 2);

export class ShiftView extends AnvilView {
  draw(s: ShiftState, tc: number, now: number, fx: ShiftFx, says: ShiftSay[]): void {
    let i = -1;
    while (i + 1 < s.pieces.length && tc >= s.pieces[i + 1].t0) i++;
    const p = s.pieces[i], beat = p?.beat ?? 60 / SHIFT.bpm[0], from = p?.t0 ?? SHIFT.first;
    const swell = Math.max(0, 1 - (((tc - from) / beat) % 1) / 0.35) ** 2, b = tc < SHIFT.first ? 0.3 : 0.5 + 0.3 * Math.max(0, swell);
    // How far the piece has come: its blows landed against the ones it needs.
    const bs = p ? pieceBlows(s, i) : [], need = Math.max(1, Math.ceil(bs.length * SHIFT.keep));
    const k = p?.out === 'made' ? 1 : Math.min(1, bs.filter((x) => x.mark && x.mark !== 'cold').length / need);
    this.paint(b, now, fx.swing, fx.last, [], p ? (g, x, y, h, hot) => SHIFT_ART[p.kind](g, x, y, h, hot, k) : () => {});
    const g = this.glow;
    // Halvard's hand hammer, down on his taps where the blow is to land.
    const tk = fx.tap ? Math.max(0, 1 - (now - fx.tap.t0) / 0.18) : 0, hx = PIECE.x + 4 + Math.round((fx.tap?.k ?? 0.3) * (PIECE.w - 8)), hy = PIECE.y - 5 - Math.round((1 - tk) * 10);
    dot(this.lit, hx - 12, hy - 7, 12, 2, '#6a4a2a'), dot(this.lit, hx - 2, hy - 3, 5, 4, '#5a5660'), dot(this.lit, hx - 2, hy - 3, 5, 1, '#9a94a0');
    if (tk > 0.4) dot(g, hx - 1, PIECE.y - 1, 2, 2, '#fff4d0');
    this.row(s, i, tc, beat, from);
    if (p) drawText(g, SHIFTW.names[p.kind], mid(SHIFTW.names[p.kind]), 22, '#c8bca8');
    if (s.streak >= 2) {
      const w = SHIFTW.streak(s.streak);
      drawText(g, w, mid(w), 32, s.streak > 5 ? '#ffd27a' : '#e8e0d0');
    }
    for (const w of says) drawText(g, w.s, mid(w.s), 78 - Math.round((now - w.t0) * 14), w.col);
    this.finishScene(b, now);
  }

  /** The beat marks up top (the count-in's one bar before the first piece), Halvard's taps or your blows under them. */
  private row(s: ShiftState, i: number, tc: number, beat: number, from: number): void {
    const g = this.glow, p = s.pieces[i], answer = !!p && tc >= p.ans, t0 = p ? (answer ? p.ans : p.t0) : from;
    const n = (p ? barsOf(p.pat) : 1) * BEAT.bar * 2, w = 96 / n, x0 = 12, half = beat / 2, done = Math.max(0, Math.min(n, (tc - t0) / half));
    for (let j = 0; j < n; j += 2) {
      const strong = j % 8 === 0;
      dot(g, x0 + j * w, strong ? 2 : 4, strong ? 2 : 1, strong ? 5 : 3, done >= j ? '#c8a070' : '#4a4250');
    }
    dot(g, x0, 8, Math.round(done * w), 1, '#c8a070');
    if (!p) return;
    const bs = pieceBlows(s, i);
    p.pat.forEach((h, j) => {
      const x = x0 + h * w - 1, y = 12;
      if (!answer) return dot(g, x, y, 3, 3, tc >= p.t0 + h * half ? '#fff4d0' : '#4a4250');
      const m = bs[j]?.mark;
      if (m) dot(g, x, y, 3, 3, MARK_COL[m]);
      else dot(g, x, y, 3, 1, '#e8e0d0'), dot(g, x, y + 2, 3, 1, '#e8e0d0'), dot(g, x, y + 1, 1, 1, '#e8e0d0'), dot(g, x + 2, y + 1, 1, 1, '#e8e0d0');
    });
  }
}
