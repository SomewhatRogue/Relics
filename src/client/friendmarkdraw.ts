/**
 * The friends' icons on the screen (friendmark.ts has the sums): their class's own mark on a small dark plate with a point toward
 * them, their name's first letters beside it and under those how far. Down, it is red and beats. Drawn at the overlay's pixels.
 */
import type { ArenaRoom } from '../sim/room';
import type { Hero } from '../sim/types';
import { WEAPONS } from '../shared/tuning';
import { CLASS_COL } from './doormarks';
import type { Box, Screen } from './edgewarn';
import { FRIEND, friendMarks, type Friend, type FriendMark } from './friendmark';
import { icon } from './icons';
import { drawText, textWidth } from './pixfont';

const PLATE = '#161a20', OUTLINE = '#07080a', RED = '#ff6a5a', HOT = '#ffd8cc', DEEP = '#5a1410';
const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const letters = (h: Hero) => (h.tag ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
const isDown = (h: Hero) => h.act === 'down' || !!h.out;

export class FriendIcons {
  shown: FriendMark[] = [];
  private who = new Map<string, Hero>();

  /** `at`: where a hero's middle is drawn (the overlay's pixels); `keep`: the warnings already placed. */
  update(room: ArenaRoom, meId: string, at: (h: Hero) => [number, number], s: Screen, keep: readonly Box[]): FriendMark[] {
    const me = room.heroes.find((h) => h.id === meId);
    this.who.clear();
    if (!me) return (this.shown = []);
    for (const h of room.heroes) if (h.id !== meId && h.id !== 'squire') this.who.set(h.id, h);
    const list: Friend[] = [...this.who.values()].map((h) => ({ id: h.id, x: h.x, y: h.y, down: isDown(h) }));
    return (this.shown = friendMarks(list, me, (f) => at(this.who.get(f.id)!), (f, far) => Math.max(0, textWidth(letters(this.who.get(f.id)!), true), far === null ? 0 : textWidth(String(far), true)) + 1, s, keep));
  }

  draw(g: CanvasRenderingContext2D, now: number): void {
    for (const m of this.shown) this.one(g, m, now);
  }

  private one(g: CanvasRenderingContext2D, m: FriendMark, now: number): void {
    const h = this.who.get(m.id);
    if (!h) return;
    const cls = WEAPONS[h.weapon].cls, x = Math.round(m.x), y = Math.round(m.y), beat = m.down && !still && (now * 1.6) % 1 < 0.35, r = beat ? 7 : 6, col = m.down ? (beat ? HOT : RED) : CLASS_COL[cls], dim = m.down ? '#8a2018' : shade(col);
    // The point toward them: out from the plate, except over one who is in the picture, where it points down at them.
    const [px, py] = m.edge === 'right' ? [1, 0] : m.edge === 'left' ? [-1, 0] : m.edge === 'top' ? [0, -1] : [0, 1];
    for (const [q, c] of [[1, OUTLINE], [0, m.edge === 'left' || m.edge === 'top' ? col : dim]] as const) for (let k = 0; k < 3; k++) {
      const w = 2 - k + q, a = r + 1 + k;
      g.fillStyle = c;
      px ? g.fillRect(x + px * a + (px < 0 ? -q : 0), y - w, 1 + q, w * 2 + 1) : g.fillRect(x - w, y + py * a + (py < 0 ? -q : 0), w * 2 + 1, 1 + q);
    }
    // The plate, its corners cut, lit from the upper left like everything else.
    plate(g, x, y, r + 1, OUTLINE), plate(g, x, y, r, dim);
    (g.fillStyle = col), g.fillRect(x - r + 1, y - r, r * 2 - 1, 1), g.fillRect(x - r, y - r + 1, 1, r * 2 - 1);
    plate(g, x, y, r - 1, m.down ? DEEP : PLATE);
    g.drawImage(icon(cls, m.down ? (beat ? '#ffffff' : '#ffb0a4') : col), x - 5, y - 5);
    const words = [letters(h), m.far === null ? '' : String(m.far)].filter(Boolean), top = y - Math.floor((words.length * 7 - 2) / 2);
    words.forEach((w, i) => {
      const tw = textWidth(w, true), wx = m.flip ? x - FRIEND.half - FRIEND.gap - tw + 1 : x + FRIEND.half + FRIEND.gap;
      drawText(g, w, wx, top + i * 7, m.down ? RED : i ? '#e8dcc0' : col, true);
    });
  }
}

function plate(g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  (g.fillStyle = col), g.fillRect(x - r + 1, y - r, r * 2 - 1, r * 2 + 1), g.fillRect(x - r, y - r + 1, r * 2 + 1, r * 2 - 1);
}
function shade(c: string): string {
  const n = parseInt(c.slice(1), 16), k = 0.55;
  return `rgb(${((n >> 16) & 255) * k | 0},${((n >> 8) & 255) * k | 0},${(n & 255) * k | 0})`;
}
