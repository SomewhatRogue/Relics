/**
 * The low view's quick words on the screen (lowwords.ts says which): over a foe's or a friend's head, the number over the word; your
 * own under your feet, where nothing is coming. On a canvas of their own at the world's fine pixels, twice the overlay's, so a far
 * one can be small; it is only touched while there is a word up.
 */
import type { ArenaRoom } from '../sim/room';
import { PERSON } from '../shared/vale/scale';
import { TALL } from './aimfoes';
import { faceSprite, faceWidth, type PixFace } from './pixface';
import { drawText, textWidth } from './pixfont';
import { tallFace } from './pixtall';
import { READ_LIFE } from './saylines';
import { SIZES, sizeFor, type LowText } from './lowwords';

/** Where a body is on the screen (the overlay's pixels): its middle, the top of its head and its feet. `mine`: your own hero. `lift`: what is over its head already. */
export interface Stood { x: number; top: number; foot: number; mine?: boolean; lift?: number }
type Spot = (x: number, y: number, z: number) => [number, number];
/** Whose a word is, where they are now; one gone since, where they were. */
export function stood(room: ArenaRoom, meId: string, t: LowText, P: Spot, lerp: (key: string, x: number, y: number) => [number, number], lift: (x: number, y: number, z?: number) => number, marked?: ReadonlySet<number>): Stood | null {
  const e = t.who?.[0] === 'e' ? room.enemies.find((o) => 'e:' + o.id === t.who) : undefined, h = t.who?.[0] === 'h' ? room.heroes.find((o) => 'h:' + o.id === t.who) : undefined, b = e ?? h;
  if (b) { const [x, y] = lerp(t.who!, b.x, b.y); t.on = { x, y }; }
  if (!t.on) return null;
  const { x, y } = t.on, up = lift(x, y, b?.z), [sx, foot] = P(x, up, y), [, top] = P(x, up + (e ? e.radius * TALL : PERSON), y), mine = h?.id === meId;
  return { x: sx, foot, top, mine, lift: h && !mine ? 8 : e && marked?.has(e.id) ? 9 : 0 };
}
const isNumber = (s: string) => /^\d+$/.test(s);
let tallOne: PixFace | undefined;
const tall = () => (tallOne ??= tallFace());

export class LowWords {
  readonly canvas = document.createElement('canvas');
  private g = this.canvas.getContext('2d')!;
  private W = 1;
  private H = 1;
  private clean = true;

  constructor() {
    Object.assign(this.canvas.style, { position: 'fixed', left: '0', top: '0', pointerEvents: 'none', imageRendering: 'pixelated', display: 'none' });
  }
  resize(W: number, H: number, css: [string, string]): void {
    (this.canvas.width = this.W = W * 2), (this.canvas.height = this.H = H * 2), (this.clean = true);
    [this.canvas.style.width, this.canvas.style.height] = css;
  }
  show(on: boolean): void {
    this.canvas.style.display = on ? '' : 'none';
  }

  /** This frame's: `P` a spot to the screen, `lerp` where somebody is drawn, `lift` how high the ground is under one, `marked`: the foes with a gold mark over them. */
  frame(room: ArenaRoom, meId: string, texts: readonly LowText[], P: Spot, lerp: (key: string, x: number, y: number) => [number, number], lift: (x: number, y: number, z?: number) => number, marked: ReadonlySet<number>): void {
    this.draw(texts, (t) => stood(room, meId, t, P, lerp, lift, marked));
  }

  draw(texts: readonly LowText[], stood: (t: LowText) => Stood | null): void {
    const { g } = this;
    if (!this.clean) g.clearRect(0, 0, this.W, this.H), (this.clean = true);
    const quick = texts.filter((t) => t.max < READ_LIFE).map((t) => ({ t, at: stood(t) })).filter((q): q is { t: LowText; at: Stood } => !!q.at && q.at.foot > 0 && q.at.top < this.H / 2);
    if (!quick.length) return;
    this.clean = false;
    const put: [number, number, number, number][] = [], lines = new Map<string, number>();
    // (The nearest first, and on each body the word before its number.)
    for (const { t, at } of quick.sort((a, b) => b.at.foot - a.at.foot || +isNumber(a.t.s) - +isNumber(b.t.s))) {
      const big = (at.foot - at.top) * 2, wide = SIZES.map((z) => (z.face === 'tall' ? faceWidth(tall(), t.s) : textWidth(t.s, z.face === 'small')) * z.k), i = sizeFor(wide, big);
      if (i < 0) continue;
      const z = SIZES[i], w = wide[i], up = at.mine ? 1 : -1, key = t.who ?? `${at.x},${at.foot}`, had = lines.get(key) ?? 0, h = z.cap + z.k * 2 + 1, rise = Math.round((1 - t.life / t.max) * 6);
      const x = Math.max(3, Math.min(this.W - w - 3, Math.round(at.x * 2 - w / 2)));
      let y = at.mine ? at.foot * 2 + 8 + had + rise : at.top * 2 - 5 - (at.lift ?? 0) * 2 - had - z.cap - rise;
      // (Two foes side by side: the further one's goes over the nearer one's, or is left out.)
      let tries = 0;
      while (tries < 3 && put.some((b) => x < b[2] && x + w > b[0] && y < b[3] && y + z.cap > b[1])) (y += up * h), tries++;
      if (tries === 3 || y < 2 || y > this.H - z.cap) continue;
      put.push([x - 2, y - 2, x + w + 2, y + z.cap + 2]), lines.set(key, had + h + tries * h);
      g.globalAlpha = Math.min(1, t.life * 4);
      this.word(t, z, x, Math.round(y));
    }
    g.globalAlpha = 1;
  }

  /** `x`, `y`: the top left of its letters, in this canvas's pixels. */
  private word(t: LowText, z: (typeof SIZES)[number], x: number, y: number): void {
    const { g } = this;
    if (z.face === 'tall') return void g.drawImage(faceSprite(tall(), t.s, t.col), x - 1, y - 1);
    if (z.k === 1) return drawText(g, t.s, x, y, t.col, true);
    g.save(), g.translate(x, y), g.scale(2, 2), (g.imageSmoothingEnabled = false), drawText(g, t.s, 0, 0, t.col, z.face === 'small'), g.restore();
  }
}
