import { describe, expect, it } from 'vitest';
import type { Box, Screen } from '../src/client/edgewarn';
import { FRIEND, friendMarks, type Friend } from '../src/client/friendmark';

const me = { x: 0, y: 0 };
// The upright phone in the overlay's pixels (two CSS pixels each): the stick, the guard, GRAB, ATTACK, the flask, the bars, the corner, the quest's words and the party card.
const boxes: Box[] = [[25, 314, 72, 361], [99, 336, 131, 368], [96, 375, 128, 406], [137, 353, 183, 399], [159, 275, 191, 307], [2, 0, 95, 21], [129, 0, 195, 22], [2, 20, 110, 48], [5, 51, 108, 73]];
const S: Screen = { W: 195, H: 422, hx: 97, hy: 264, boxes, half: 7, gap: 4 };
const at = (f: Friend): [number, number] => (f.y > 7 ? [97 + f.x * 24, 1300] : [97 + f.x * 24, 264 + f.y * 10]);
const pal = (id: string, x: number, y: number, down = false): Friend => ({ id, x, y, down });
const put = (fs: Friend[], keep: Box[] = []) => friendMarks(fs, me, at, (_, far) => (far === null ? 12 : 13), S, keep);
const meets = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const sound = (ms: ReturnType<typeof put>, keep: Box[] = []) => {
  for (const [i, m] of ms.entries()) {
    expect(m.box[0]).toBeGreaterThanOrEqual(0), expect(m.box[2]).toBeLessThanOrEqual(S.W), expect(m.box[1]).toBeGreaterThanOrEqual(0), expect(m.box[3]).toBeLessThanOrEqual(S.H);
    for (const b of [...boxes, ...keep, ...ms.slice(0, i).map((o) => o.box)]) expect(meets(m.box, b)).toBe(false);
  }
};

describe('friends off the screen', () => {
  it('has an icon at the edge toward each, and none for one you can see', () => {
    const ms = put([pal('a', -9, -2), pal('b', 9, -2), pal('c', 0, 20), pal('d', 1, -5)]);
    expect(Object.fromEntries(ms.map((m) => [m.id, m.edge]))).toEqual({ a: 'left', b: 'right', c: 'foot' });
    expect(ms.find((m) => m.id === 'a')!.x).toBeLessThan(20);
    expect(ms.find((m) => m.id === 'b')!).toMatchObject({ flip: true });
    sound(ms);
  });
  it('says how far only once they are a way off', () => {
    expect(put([pal('a', -14, 0)])[0].far).toBeNull();
    expect(put([pal('a', -30, 0)])[0].far).toBe(30);
  });
  it('marks one straight ahead but too far to be drawn, over where they stand', () => {
    const far = put([pal('a', 0, -(FRIEND.drawn + 4) / 10)]);
    expect(far).toEqual([]);
    const m = friendMarks([pal('a', 0, -60)], me, () => [97, 120], () => 13, S)[0];
    expect(m).toMatchObject({ edge: 'over', far: 60 });
    expect(m.y).toBeLessThan(120);
  });
  it('stacks two the same way, whoever is down first, and never lets them swap', () => {
    const two = put([pal('b', 12, 0), pal('a', 13, 0)]), down = put([pal('b', 12, 0, true), pal('a', 13, 0)]);
    expect(two.map((m) => m.id)).toEqual(['a', 'b']), expect(down.map((m) => m.id)).toEqual(['b', 'a']);
    sound(two), sound(down);
    expect(put([pal('b', 13, 0), pal('a', 12, 0)]).map((m) => m.id)).toEqual(['a', 'b']);
  });
  it('keeps clear of the buttons, the cards and the warnings wherever a full party stands', () => {
    const warn: Box[] = [[2, 255, 20, 273], [175, 255, 193, 273], [88, 316, 106, 334]];
    for (let q = 0; q < 48; q++) {
      const t = (q / 48) * Math.PI * 2, x = Math.cos(t) * 25, y = Math.sin(t) * 25, ms = put([pal('a', x, y), pal('b', x + 1, y), pal('c', x, y + 1, true)], warn);
      sound(ms, warn);
      if (Math.abs(x) > 5) expect(ms.length).toBe(3);
    }
  });
});
