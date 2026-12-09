import { describe, expect, it } from 'vitest';
import { oneWayOut } from '../src/client/panelout';

const hide = () => undefined;
const b = (label: string) => ({ label, act: () => undefined });
const labels = (x: { label: string }[]) => x.map((y) => y.label);

describe('one way out of a panel', () => {
  it('adds CLOSE last when the caller gave none', () => {
    expect(labels(oneWayOut([b('BUY')], false, hide))).toEqual(['BUY', 'CLOSE']);
  });
  it("a caller's CLOSE replaces the panel's own: one close", () => {
    expect(labels(oneWayOut([b('CLOSE'), b('BUY')], false, hide))).toEqual(['BUY', 'CLOSE']);
  });
  it('a sub-screen shows BACK only, never CLOSE beside it', () => {
    expect(labels(oneWayOut([b('GIVE'), b('BACK')], false, hide))).toEqual(['GIVE', 'BACK']);
    expect(labels(oneWayOut([b('CLOSE'), b('BACK'), b('GIVE')], false, hide))).toEqual(['GIVE', 'BACK']);
  });
  it('a question keeps its two answers and no third close', () => {
    expect(labels(oneWayOut([b('YES'), b('NO')], true, hide))).toEqual(['YES', 'NO']);
  });
  it('the leave control is always the last button, and only one', () => {
    expect(labels(oneWayOut([b('BACK'), b('A'), b('BACK'), b('B')], false, hide))).toEqual(['A', 'B', 'BACK']);
  });
});
