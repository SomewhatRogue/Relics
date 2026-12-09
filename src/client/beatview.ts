/**
 * Halvard's anvil for the forge on the beat (shared/forgebeat.ts; docs/design/forge-on-the-beat.md): the
 * forge and anvil as before (anvilview.ts), the piece along the face taking shape part by part
 * (forgeart.ts: a blade, a hafted head, a bow's ironwork, a staff's head or a plate of armour), Halvard's hand hammer from the left tapping his call, your sledge from the right. The beat
 * is seen as well as heard: a row of beat marks up top that fills as the phrase goes by, his taps lighting
 * as they ring, your blows owed as hollow marks filled by how they landed; the steel's glow swells on each
 * beat. The quench: the piece comes out white and fades, and the mark up top is the colour to strike on.
 * The lag check before the count-in shows its words over the beat marks.
 */
import { phraseAt, type ForgeState } from '../shared/forgebeat';
import type { StrikeMark } from '../shared/forgestrike';
import { drawText, textWidth } from './pixfont';
import { ANVILW, BEATW } from './pastimewords';
import { dot } from './pastimecanvas';
import { AnvilView } from './anvilview';
import { hot, HEAT, STEEL, type BladeShape } from './swordart';
import { drawPiece, pieceX, shapeOf } from './forgeart';

const MARK: Record<StrikeMark, string> = { clean: ANVILW.clean, fair: ANVILW.fair, cold: ANVILW.cold };
export const MARK_COL: Record<StrikeMark, string> = { clean: '#ffd27a', fair: '#e8e0d0', cold: '#8a8478' };
/** The blade's tang end and line; how hot the quench's right moment is. */
export const BLADE = { x: 22, y: 106 } as const, RIGHT = 0.6;

export interface BeatFx { swing: number; struck: { mark: StrikeMark; t0: number; x: number; quench: boolean } | null; tap: { t0: number; x: number } | null }

export class BeatView extends AnvilView {
  /** The piece as it stands (forgeart.ts). */
  shapeOf(s: ForgeState): BladeShape {
    return shapeOf(s);
  }

  /** How bright the steel is now: a swell on every beat; in the quench, white from the fire and fading. */
  heat(s: ForgeState): number {
    const t = s.t, p = phraseAt(s), beatK = Math.max(0, 1 - (((t - s.start) / s.beat) % 1) / 0.35) ** 2;
    if (p && p.part === s.quench) {
      if (p.call) return Math.min(1, 0.55 + (0.45 * (t - p.t0)) / (p.t1 - p.t0));
      const at = s.blows.find((b) => b.part === s.quench)!.at;
      return Math.max(0.15, 1 - ((1 - RIGHT) * (t - p.t0)) / (at - p.t0));
    }
    return t < s.start ? 0.5 : 0.55 + 0.3 * beatK;
  }

  renderBeat(s: ForgeState, now: number, fx: BeatFx): void {
    this.begin();
    const { lit, glow } = this, shape = this.shapeOf(s), b = shape.cold ? 0 : this.heat(s), y = BLADE.y;
    for (let i = 0; i < 18; i++) dot(glow, 26 + i * 4, 58 - (i * 7) % 5, 3, 2, (Math.floor(now * 3 + i) % 3) ? '#a83a1e' : '#f0a040');
    // Halvard's tongs on the tang.
    dot(lit, 0, y - 8, 14, 7, '#3a3440'), dot(lit, 12, y - 6, 5, 4, '#c89070');
    dot(lit, 16, y - 3, 10, 1, '#2a2630'), dot(lit, 16, y + 3, 10, 1, '#2a2630');
    drawPiece(s.family, shape.cold ? lit : glow, BLADE.x, y, shape, shape.cold ? STEEL : hot(b));
    // Where the next blow is owed (or Halvard's tap just landed): a small bright mark on the steel.
    const p = phraseAt(s), next = p && !p.call ? this.owed(s, p.part) : null;
    if (next) dot(glow, pieceX(s, BLADE.x, shape, p!.part, next.i, next.n) - 1, y - 1, 2, 2, '#fff4d0');
    // Halvard's hand hammer, coming down on his taps.
    const tk = fx.tap ? Math.max(0, 1 - (now - fx.tap.t0) / 0.18) : 0, hx = fx.tap?.x ?? 40, hy = y - 6 - Math.round((1 - tk) * 12);
    dot(lit, hx - 12, hy - 8, 12, 2, '#6a4a2a'), dot(lit, hx - 2, hy - 3, 5, 4, '#5a5660'), dot(lit, hx - 2, hy - 3, 5, 1, '#9a94a0'), dot(lit, hx - 16, hy - 11, 5, 5, '#c89070');
    // Your sledge, up and waiting or coming down.
    const sx = fx.struck?.x ?? 70, sy = y - 8 - Math.round((1 - fx.swing) * 34);
    dot(lit, sx + 4, sy + 2, 30, 3, '#6a4a2a'), dot(lit, sx - 4, sy - 3, 10, 9, '#16141a'), dot(lit, sx - 3, sy - 2, 8, 7, '#5a5660'), dot(lit, sx - 3, sy - 2, 8, 2, '#9a94a0');
    dot(lit, sx + 20, sy, 6, 6, this.skin), dot(lit, sx + 22, sy + 6, 10, 20, '#4a4048');
    if (fx.struck) this.strikeFx(fx.struck, now, y);
    this.row(s, p);
    this.finishScene(b, now);
  }

  /** The `i`th of `n` blows of a part still owed. */
  private owed(s: ForgeState, part: number): { i: number; n: number } | null {
    const bs = s.blows.filter((b) => b.part === part), i = bs.findIndex((b) => !b.mark);
    return i < 0 ? null : { i, n: bs.length };
  }

  private strikeFx(st: NonNullable<BeatFx['struck']>, now: number, y: number): void {
    const k = now - st.t0;
    if (st.quench && k < 1.6) for (let i = 0; i < 9; i++) dot(this.glow, st.x - 20 + i * 5 + Math.sin(i * 3 + k * 4) * 2, y - 8 - k * (18 + (i % 3) * 6), 3, 3, i % 2 ? '#c8c4d0' : '#8a8494');
    else if (k < 0.45) {
      const n = st.mark === 'clean' ? 12 : st.mark === 'fair' ? 7 : 3;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (1.05 + (i / n) * 0.9), d = 6 + k * (40 + (i % 3) * 12);
        dot(this.glow, st.x + Math.cos(a) * d, y + Math.sin(a) * d + k * k * 60, 1, 1, i % 2 ? '#ffd27a' : '#ffffff');
      }
    }
    if (k < 1) drawText(this.glow, MARK[st.mark], Math.round(60 - (textWidth(MARK[st.mark]) + 1) / 2), 84 - Math.round(k * 8), MARK_COL[st.mark]);
  }

  /** The beat marks up top, the part's name over them; the count-in shows its one bar. */
  private row(s: ForgeState, p: ReturnType<typeof phraseAt>): void {
    const bar = s.beat * 4, g = this.glow, t = s.t, t0 = p ? p.t0 : s.start + Math.max(0, Math.floor((t - s.start) / bar)) * bar, bars = p ? p.t1 - p.t0 > s.beat * 5 ? 2 : 1 : 1;
    const n = bars * 8, w = 96 / n, x0 = 12, half = s.beat / 2, done = Math.max(0, Math.min(n, (t - t0) / half));
    // Above the forge's arch, clear of it.
    const Y = -26;
    const checking = !!s.check && t < s.check.t1 + 0.4;
    if (checking) { const w = BEATW.check; drawText(g, w, Math.round(60 - (textWidth(w) + 1) / 2), Y + 2, '#c8a070'); }
    if (p) { const name = BEATW.parts[s.parts[p.part]]; drawText(g, name, Math.round(60 - (textWidth(name) + 1) / 2), Y + 2, '#8a8494'); }
    for (let i = 0; i < n; i += 2) {
      const strong = i % 8 === 0, on = done >= i;
      dot(g, x0 + i * w, Y + (strong ? 18 : 20), strong ? 2 : 1, strong ? 5 : 3, on ? '#c8a070' : '#4a4250');
    }
    dot(g, x0, Y + 24, Math.round(done * w), 1, '#c8a070');
    if (!p) return;
    const answer = !p.call, blows = answer ? s.blows.filter((b) => b.part === p.part) : [], y = Y + 11;
    p.hits.forEach((h, i) => {
      const x = x0 + h * w - 1, rung = t >= p.t0 + h * half;
      if (!answer) return dot(g, x, y, 3, 3, rung ? '#fff4d0' : '#4a4250');
      const m = blows[i]?.mark;
      if (p.part === s.quench) dot(g, x - 1, y - 1, 5, 5, '#1a0c0a'), dot(g, x, y, 3, 3, HEAT[4]);
      else if (m) dot(g, x, y, 3, 3, MARK_COL[m]);
      else dot(g, x, y, 3, 1, '#e8e0d0'), dot(g, x, y + 2, 3, 1, '#e8e0d0'), dot(g, x, y + 1, 1, 1, '#e8e0d0'), dot(g, x + 2, y + 1, 1, 1, '#e8e0d0');
    });
  }
}
