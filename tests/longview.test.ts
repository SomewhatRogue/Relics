/** The camera down the arrow (three/longview3d.ts) and the arrow turned finely (client/longaim.ts). */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { FINE, FineAim } from '../src/client/longaim';
import { LowCam } from '../src/client/three/lowcam3d';

const SIZES: [string, number, number][] = [['phone', 390, 844], ['laptop', 1200, 750], ['phone on its side', 844, 390]];
function look(W: number, H: number, deg: number, on = true) {
  const c = new LowCam(), a = (deg * Math.PI) / 180, f = [Math.sin(a), -Math.cos(a)] as const;
  for (let i = 0; i < 90; i++) c.long.aim(on, f[0], f[1]), c.update(50, 0, 60, 0, W, H, 1 / 30, 0);
  const at = (d: number, up = 1): [number, number] => { const v = new THREE.Vector3(50 + f[0] * d, up, 60 + f[1] * d).project(c.cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
  /** How tall a goblin stands there, a share of the screen. */
  return { c, at, tall: (d: number) => at(d, 0)[1] - at(d, 1.55)[1] };
}

describe('the view down the arrow', () => {
  it.each(SIZES)('%s: what is far off up the picture stands about twice as big, in the middle, over her', (_, W, H) => {
    for (const deg of [-40, -20, 0, 20, 40]) {
      const was = look(W, H, deg, false), now = look(W, H, deg);
      for (const d of [26, 34, 50]) {
        expect(now.tall(d) / was.tall(d), `${deg} at ${d}`).toBeGreaterThan(1.7);
        const [x, y] = now.at(d);
        expect(Math.abs(x - 0.5), `${deg} at ${d}`).toBeLessThan(0.16);
        expect(y).toBeGreaterThan(0.25);
        expect(y).toBeLessThan(0.62);
      }
      // (Never turned: only its place, its lens and the picture's slide.)
      expect(now.c.cam.rotation.y).toBe(0);
      // Her head and shoulders are in it, to one side and under the arrow's line.
      const [hx, hy] = now.at(0, 1.9);
      expect(hx).toBeGreaterThan(-0.02);
      expect(hx).toBeLessThan(0.5);
      expect(hy).toBeLessThan(1);
      expect(hy).toBeGreaterThan(now.at(26)[1]);
    }
  });
  it.each(SIZES)('%s: across or back toward the camera it lifts and goes out along it, with her still in the picture', (_, W, H) => {
    for (const deg of [90, 135, 180, -100]) {
      const now = look(W, H, deg), [x, y] = now.at(0);
      for (const v of [x, y]) expect(v, String(deg)).toBeGreaterThan(0.02), expect(v, String(deg)).toBeLessThan(0.98);
      expect(now.c.lift).toBeGreaterThan(0.95);
    }
  });
  it('comes out again when it is loosed', () => {
    const { c } = look(390, 844, 0), fov = c.cam.fov;
    for (let i = 0; i < 60; i++) c.long.aim(false, 0, -1), c.update(50, 0, 60, 0, 390, 844, 1 / 30, 0);
    expect(c.cam.fov).toBeGreaterThan(fov * 1.6);
    expect(c.cam.position.x).toBeCloseTo(50, 1);
  });
});

describe('turning the arrow', () => {
  const north = { fx: 0, fy: -1 }, deg = (w: [number, number] | null) => (w ? (Math.atan2(w[0], -w[1]) * 180) / Math.PI : NaN);
  it('right is right whichever way it points, several times finer than a drag', () => {
    for (const [h, side] of [[north, 1], [{ fx: 0, fy: 1 }, -1]] as const) {
      const f = new FineAim();
      f.turn(true, h, [100, 100], true, 0);
      const w = f.turn(true, h, [142, 100], true, 0.03)!.way!, a = Math.atan2(w[1], w[0]) - Math.atan2(h.fy, h.fx);
      expect(a * side).toBeCloseTo(42 / FINE.arm, 5);
      expect(w[0]).toBeGreaterThan(0);
    }
    // (A drag off ATTACK that far points anywhere.)
    expect((42 / FINE.arm) * 57.3).toBeLessThan(6);
  });
  it('a thumb that has not moved leaves it to the mark; one that has takes it from where the mark had it', () => {
    const f = new FineAim(), east = { fx: Math.sin(0.3), fy: -Math.cos(0.3) };
    expect(f.turn(true, north, [100, 100], false, 0)).toEqual({ way: null });
    expect(f.turn(true, east, [103, 100], false, 0.03)).toEqual({ way: null });
    expect(deg(f.turn(true, east, [110, 100], false, 0.06)!.way)).toBeCloseTo(17.2 + (7 / FINE.arm) * 57.3, 0);
  });
  it('at rest on a foe it goes with it; let go, it holds a moment, and then the view is out', () => {
    const f = new FineAim();
    f.turn(true, north, [100, 100], true, 0), f.turn(true, north, [120, 100], true, 0.05);
    f.rest([1, -3], 0.1);
    expect(deg(f.turn(true, north, [120, 100], true, 0.1)!.way)).toBeLessThan(4);
    f.rest([1, -3], 0.3);
    expect(deg(f.turn(true, north, [120, 100], true, 0.33)!.way)).toBeCloseTo(18.4, 0);
    expect(deg(f.turn(false, north, null, false, 0.36)!.way)).toBeCloseTo(18.4, 0);
    expect(f.turn(false, north, null, false, 1)).toBeNull();
  });
});
