import { describe, expect, it } from 'vitest';
import { Trail } from '../src/client/three/crisp/trail';

describe('a blade\'s trail', () => {
  it('shows nothing, and holds no broken point, when the blow it follows has a number missing', () => {
    const t = new Trail({ uLit: { value: null } } as never), pos = () => [...(t.mesh.geometry.getAttribute('position').array as Float32Array)];
    t.draw((k, b, p) => (b.set(k, 0, 0), p.set(k, 1, 0)));
    expect(t.mesh.visible).toBe(true);
    t.draw((k, b, p) => (b.set(k, 0, 0), p.set(NaN, 1, 0)));
    expect(t.mesh.visible).toBe(false);
    expect(pos().every(Number.isFinite)).toBe(true);
  });
});
