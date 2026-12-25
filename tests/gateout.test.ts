import { describe, expect, it } from 'vitest';
import { GateOut, stillHeld, through } from '../src/client/gateout';

const gate = { x: 28, y: 1.2 }, town = { h: 40 }, valley = { h: 768 }, road = { x: 256, y: 762 };
describe('walking through the north gate', () => {
  it('takes you out as you walk north under the arch, straight or a little across', () => {
    expect(through('town', { x: 28.4, y: 2.6 }, { x: 0, y: -1 }, gate, town)).toBe(true);
    expect(through('town', { x: 28.4, y: 2.6 }, { x: 0.5, y: -0.8 }, gate, town)).toBe(true);
  });
  it('leaves you be standing there, walking past, walking away, or elsewhere', () => {
    expect(through('town', { x: 28.4, y: 2.6 }, { x: 0, y: 0 }, gate, town)).toBe(false);
    expect(through('town', { x: 28.4, y: 2.2 }, { x: 0.98, y: -0.2 }, gate, town)).toBe(false);
    expect(through('town', { x: 28.4, y: 2.2 }, { x: 0.75, y: -0.66 }, gate, town)).toBe(false);
    expect(through('town', { x: 28.4, y: 2.6 }, { x: 0, y: 1 }, gate, town)).toBe(false);
    expect(through('town', { x: 33, y: 2.6 }, { x: 0, y: -1 }, gate, town)).toBe(false);
  });
  it('home again, the stick that walked you in walks you no further till it is let go or turned', () => {
    expect([stillHeld({ x: 0, y: 1 }), stillHeld({ x: 0.5, y: 0.8 }), stillHeld({ x: 0, y: 0 }), stillHeld({ x: 0.9, y: 0.3 }), stillHeld({ x: 0, y: -1 })]).toEqual([true, true, false, false, false]);
    const g = Object.assign(new GateOut(), { held: true });
    expect([g.holds({ x: 0, y: 1 }), g.holds({ x: 0, y: 0.9 }), g.holds({ x: 0, y: 0 }), g.holds({ x: 0, y: 1 })]).toEqual([true, true, false, false]);
  });
  it('takes you in at the end of the road, walking, never shoved', () => {
    expect(through('valley', { x: 250, y: 765.4 }, { x: 0, y: 1 }, road, valley)).toBe(true);
    expect(through('valley', { x: 250, y: 767 }, { x: 0, y: 0 }, road, valley)).toBe(false);
    expect(through('valley', { x: 60, y: 767 }, { x: 0, y: 1 }, road, valley)).toBe(false);
  });
});
