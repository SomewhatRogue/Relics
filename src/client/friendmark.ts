/**
 * Where your friends are, at all times (Kyle, 2026-12-24: "I'd rather be able to see where your friends are offscreen by an icon at
 * all times"): in the low view each one off the screen has an icon at the edge toward them, with their name's first letters and,
 * once they are a way off, how far. The sums only, in whatever pixels the caller uses: it lies on the same edges as the warnings
 * (edgewarn.ts edgeAt), and slides along them clear of the buttons, the cards, the warnings and the other friends.
 */
import { edgeAt, type Box, type Edge, type Screen } from './edgewarn';

export interface Friend { id: string; x: number; y: number; down: boolean }
/** `over`: one on the screen but too far to be drawn, marked where they stand. (x, y) the icon's middle, `box` all of it, `flip` its words to its left. */
export interface FriendMark { id: string; x: number; y: number; edge: Edge | 'over'; far: number | null; down: boolean; flip: boolean; box: Box }

/** `said`: from how far off (tiles) the distance is written; `drawn`: past this nobody is drawn in the low view (three/lowcam3d.ts farHidden), so there is an icon though the spot is on the screen. `half` an icon, the `gap` to its words, the words' height. */
export const FRIEND = { said: 15, drawn: 46, half: 8, gap: 2, tall: 13 };

const meets = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

/** The friends to mark, each at its place. `at`: where a friend is on the screen; `words`: how wide one's words are; `keep`: what else is drawn that nothing may cover (the warnings). */
export function friendMarks(friends: readonly Friend[], me: { x: number; y: number }, at: (f: Friend) => readonly [number, number], words: (f: Friend, far: number | null) => number, s: Screen, keep: readonly Box[] = []): FriendMark[] {
  const taken: Box[] = [...s.boxes, ...keep], out: FriendMark[] = [], { half, gap } = FRIEND, lens = { ...s, half };
  // (Whoever is down chooses first; then always in the same order, so two who pass each other do not swap.)
  for (const f of [...friends].sort((a, b) => +b.down - +a.down || (a.id < b.id ? -1 : 1))) {
    const p = at(f), dx = f.x - me.x, dy = f.y - me.y, d = Math.hypot(dx, dy), far = d > FRIEND.said ? Math.round(d) : null;
    const to: { edge: Edge | 'over'; x: number; y: number } | null = edgeAt(p, dx, dy, lens) ?? (d > FRIEND.drawn ? { edge: 'over', x: p[0], y: p[1] - half - 5 } : null);
    if (!to) continue;
    const flip = to.x > s.W / 2, wide = words(f, far), long = half + (wide ? gap + wide : 0);
    const box = (x: number, y: number): Box => [x - (flip ? long : half), y - half, x + (flip ? half : long), y + half];
    const spot = clear(to, box, taken, s);
    if (!spot) continue;
    out.push({ id: f.id, ...spot, edge: to.edge, far, down: f.down, flip, box: box(spot.x, spot.y) });
    const b = box(spot.x, spot.y);
    taken.push([b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1]);
  }
  return out;
}

/** The nearest free place along the edge: up or down a side; along the foot, the top or the skyline, then a line in from it. Null if there is none. */
function clear(to: { edge: Edge | 'over'; x: number; y: number }, box: (x: number, y: number) => Box, taken: readonly Box[], s: Screen): { x: number; y: number } | null {
  const side = to.edge === 'left' || to.edge === 'right', free = (x: number, y: number) => {
    const b = box(x, y);
    return b[0] >= 1 && b[1] >= 1 && b[2] <= s.W - 1 && b[3] <= s.H - 1 && !taken.some((t) => meets(b, t));
  };
  const b0 = box(to.x, to.y), row = b0[3] - b0[1] + 2, rows = side ? [0] : to.edge === 'top' ? [0, row, row * 2, row * 3] : [0, -row, -row * 2, -row * 3];
  // (Kept whole: one whose words would run off a side starts that much further in.)
  const x0 = side ? to.x : to.x + Math.max(0, 1 - b0[0]) - Math.max(0, b0[2] - (s.W - 1));
  for (const r of rows) for (let k = 0; k <= (side ? s.H : s.W / 2); k += 2) for (const w of k ? [-k, k] : [0]) {
    const x = side ? x0 : x0 + w, y = side ? to.y + w : to.y + r;
    if (free(x, y)) return { x, y };
  }
  return null;
}
