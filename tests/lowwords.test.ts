import { describe, expect, it } from 'vitest';
import { LOWWORD, SIZES, fitLow, matters, sizeFor, whoseIs, type LowText } from '../src/client/lowwords';

const said = (s: string, who = 'e:1', life = 0.8): LowText => ({ x: 0, y: 0, s, col: '#fff', life, max: 0.8, lines: [s], who, on: { x: 0, y: 0 } });
const say = (up: LowText[], ...ws: LowText[]) => { for (const w of ws) if (fitLow(up, w)) up.push(w); return up.map((t) => t.s); };

describe('quick words in the low view', () => {
  it('shows one word a body, the one that matters most', () => {
    expect(say([], said('CHILLED'), said('FROZEN'), said('INTERRUPTED'))).toEqual(['FROZEN']);
    expect(say([], said('-10 MAGIC'), said('PERFECT'))).toEqual(['PERFECT']);
    expect(say([], said('PERFECT'), said('-10 MAGIC'))).toEqual(['PERFECT']);
    expect(matters('FROZEN')).toBeGreaterThan(matters('PERFECT')), expect(matters('CHILLED')).toBeGreaterThan(matters('-10 MAGIC'));
  });
  it('lets a lesser word have its turn once the one up has been read', () => {
    const up = [said('FROZEN', 'e:1', 0.8 - LOWWORD.hold - 0.05)];
    expect(say(up, said('CHILLED'))).toEqual(['CHILLED']);
  });
  it('adds up numbers that land together, and starts again after that', () => {
    const up: LowText[] = [];
    expect(say(up, said('11'), said('24'), said('FROZEN'))).toEqual(['35', 'FROZEN']);
    up[0].life = 0.8 - LOWWORD.join - 0.05;
    expect(say(up, said('9')).sort()).toEqual(['9', 'FROZEN']);
  });
  it('never lets one number grow for ever', () => {
    const up: LowText[] = [];
    for (let i = 0; i < 6; i++) { say(up, said('10')); for (const t of up) t.life -= 0.25; }
    expect(Number(up[0].s)).toBeLessThanOrEqual(50);
  });
  it('keeps each body its own', () => {
    expect(say([], said('FROZEN'), said('FROZEN', 'e:2'), said('12'), said('30', 'e:2'))).toEqual(['FROZEN', 'FROZEN', '12', '30']);
    expect(whoseIs({ x: 5, y: 5 }, [{ key: 'h:me', x: 4, y: 5 }, { key: 'e:3', x: 5.1, y: 5 }])).toBe('e:3');
    expect(whoseIs({ x: 9, y: 9 }, [{ key: 'h:me', x: 4, y: 5 }])).toBeUndefined();
  });
  it('shrinks with the body, and is gone before it is bigger than it', () => {
    // FROZEN, about as wide as it is in each of the sizes.
    const wide = [72, 46, 29, 23], sizes = [80, 50, 32, 24, 18].map((tall) => sizeFor(wide, tall));
    expect(sizes).toEqual([0, 1, 2, 3, -1]);
    for (let tall = 10; tall < 130; tall++) { const i = sizeFor(wide, tall); if (i >= 0) expect(SIZES[i].cap).toBeLessThan(tall * 0.3), expect(wide[i]).toBeLessThan(tall * 1.4); }
  });
});
