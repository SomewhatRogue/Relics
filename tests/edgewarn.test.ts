import { describe, expect, it } from 'vitest';
import { WARN, after, clearLine, edgeAt, heatOf, warns, type Box, type Screen, type WarnFoe } from '../src/client/edgewarn';

const blow = (t: number, aimed?: string) => ({ t, windup: 1, active: 0.1, aimed });
const foe = (id: number, x: number, y: number, more: Partial<WarnFoe> = {}): WarnFoe => ({ id, x, y, act: 'chase', attack: null, ...more });
const me = { id: 'me', x: 0, y: 0, act: 'idle' };
// A phone held upright with a Warrior's buttons: the stick, the guard, GRAB, ATTACK, the flask.
const phone: Box[] = [[51, 629, 143, 721], [199, 673, 261, 735], [193, 750, 255, 812], [274, 706, 366, 798], [318, 550, 382, 614]];
const S: Screen = { W: 390, H: 844, hx: 195, hy: 527, boxes: phone, half: 9, gap: 5 };
// A rough lens: what is more than 7 tiles behind is off the foot of the screen, 48 pixels a tile across at your hero.
const at = (e: WarnFoe): [number, number] => (e.y > 7 ? [195 + e.x * 48, 2500] : [195 + e.x * 48, 527 + e.y * 20]);
const inside = (w: { x: number; y: number }, b: Box) => w.x + 9 > b[0] && w.x - 9 < b[2] && w.y + 9 > b[1] && w.y - 9 < b[3];

describe('edge warnings', () => {
  it('warms as a blow winds up and is at its strongest just before it lands', () => {
    expect([heatOf(null), heatOf(blow(0.1)), heatOf(blow(0.8)), heatOf(blow(1.05)), heatOf(blow(1.5))]).toEqual([0, 1, 2, 2, 0]);
  });
  it('counts only a foe that is awake and after your hero', () => {
    const us = [me, { id: 'pal', x: 9, y: 0, act: 'idle' }];
    expect(after(foe(1, 3, 0), me, us, 0)).toBe(true);
    expect(after(foe(1, 7, 0), me, us, 0)).toBe(false);
    // (One looking about for a Rogue it has lost is after nobody.)
    expect(after(foe(1, 3, 0, { lost: { x: 0, y: 0, at: 0 } }), me, us, 0)).toBe(false);
    expect(after(foe(1, 7, 0, { act: 'attack', attack: blow(0.2, 'me') }), me, us, 0)).toBe(true);
    expect(after(foe(1, 1, 0, { act: 'attack', attack: blow(0.2, 'pal') }), me, us, 0)).toBe(false);
    expect(after(foe(1, 1, 0, { tauntBy: 'pal', tauntUntil: 5 }), me, us, 0)).toBe(false);
    for (const q of [{ act: 'idle' }, { act: 'dead' }, { alert: false }, { dozing: {} }, { held: true }]) expect(after(foe(1, 1, 0, q), me, us, 0)).toBe(false);
    expect(after(foe(1, 1, 0), { ...me, act: 'down' }, us, 0)).toBe(false);
  });
  it('sees an archer drawing from further than one only walking up', () => {
    const d = WARN.reach + 4;
    expect(after(foe(1, d, 0), me, [me], 0)).toBe(false);
    expect(after(foe(1, d, 0, { act: 'attack', attack: blow(0.2, 'me') }), me, [me], 0)).toBe(true);
  });
  it('puts each at the edge where it is, and nothing for one you can see', () => {
    const put = (x: number, y: number) => edgeAt(at(foe(1, x, y)), x, y, S);
    expect(put(2, -5)).toBeNull();
    expect(put(-8, -3)).toMatchObject({ edge: 'left', y: 467 });
    expect(put(8, 0)).toMatchObject({ edge: 'right', y: 527 });
    expect(put(0, 12)).toMatchObject({ edge: 'foot', x: 195 });
    expect(put(-6, 12)!.x).toBeLessThan(195);
    expect(put(-20, 9)).toMatchObject({ edge: 'left' });
    expect(edgeAt([195, -40], 0, -20, { ...S, boxes: [[4, 0, 384, 38]] })).toMatchObject({ edge: 'top', y: 52 });
  });
  it('finds the lowest line clear of the thumbs under your hero', () => {
    const y = clearLine(S, 148, 242);
    expect(y).toBeGreaterThan(S.hy + 30);
    expect(y + S.half).toBeLessThan(673);
    expect(clearLine({ ...S, boxes: [] }, 148, 242)).toBe(844 - 14);
  });
  it('shows the nearest four, over no button and no other mark', () => {
    const foes = [foe(1, 8, 3), foe(2, 9, 3), foe(3, 10, 3.2), foe(4, 0, 12), foe(5, 0, 13), foe(6, -14, 0)], w = warns(foes, me, [me], 0, at, S);
    expect(w.map((q) => q.id).sort()).toEqual([1, 2, 3, 4]);
    for (const q of w) for (const b of phone) expect(inside(q, b)).toBe(false);
    for (const a of w) for (const b of w) if (a !== b) expect(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))).toBeGreaterThanOrEqual(18);
    const two = warns([foe(4, 0, 12), foe(5, 0, 13), foe(6, 1, 14), foe(7, -1, 12)], me, [me], 0, at, S);
    expect(two).toHaveLength(4);
    // (In the order they stand, left to right, about your hero.)
    expect(two.map((q) => q.id)).toEqual([7, 4, 5, 6]);
    expect(two[1].x).toBeLessThan(S.hx);
    for (const q of two) for (const b of phone) expect(inside(q, b)).toBe(false);
  });
});
