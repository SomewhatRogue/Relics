import { describe, expect, it } from 'vitest';
import { through } from '../src/client/gateout';

const gate = { x: 28, y: 1.2 };
describe('walking through the north gate', () => {
  it('takes you out as you walk north under the arch', () => {
    expect(through('town', { x: 28.4, y: 2.6 }, -0.08, gate, 0)).toBe(true);
  });
  it('leaves you be standing there, walking past, or walking away', () => {
    expect(through('town', { x: 28.4, y: 2.6 }, 0, gate, 0)).toBe(false);
    expect(through('town', { x: 33, y: 2.6 }, -0.08, gate, 0)).toBe(false);
    expect(through('town', { x: 28.4, y: 2.6 }, 0.08, gate, 0)).toBe(false);
    expect(through('town', { x: 28.4, y: 5 }, -0.08, gate, 0)).toBe(false);
  });
  it('takes you in at the south edge of the valley, walking south', () => {
    expect(through('valley', { x: 250, y: 765.4 }, 0.08, gate, 768)).toBe(true);
    expect(through('valley', { x: 250, y: 762 }, -0.08, gate, 768)).toBe(false);
  });
});
