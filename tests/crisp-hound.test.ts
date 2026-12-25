import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { CrispHound } from '../src/client/three/crisp/crisphound';
import { CrispHounds } from '../src/client/three/crisp/crisphounds';
import { HoundWalk } from '../src/client/three/crisp/houndgait';
import * as KEYS from '../src/client/three/crisp/houndkeys';
import { HoundMoves } from '../src/client/three/crisp/houndmoves';
import { V } from '../src/client/three/crisp/kit';
import type { HoundDo } from '../src/client/three/houndpose3dr1';
import { BREEDS, COATS, MARKS } from '../src/shared/houndlook';
import type { Hero, Hound } from '../src/sim/types';

vi.mock('../src/client/three/crisp/crispon', () => ({ CRISP: true, CRISP_LAYER: 5, UNDRAWN_LAYER: 6, GRID: { ppu: 20, ox: 0, oy: 0 } }));
vi.mock('../src/client/three/camera3d', () => ({ PITCH: (36.87 * Math.PI) / 180 }));

// The Ranger's hound, crisp (crisp/crisphounds.ts and its family): every breed, every pose, feet that do not slide, and where it stands when she falls.
const dog = (o: Partial<Hound> = {}): Hound => ({ x: 0, y: 0, fx: 0, fy: 1, state: 'heel', target: 0, t: 1, next: 0, back: 0, bites: 0, moving: false, ...o });
const PAWS = ['FL3', 'FR3', 'HL4', 'HR4'], BODY = ['ch', 'pel', 'hd', 'nk', ...PAWS];

describe('the crisp hound', () => {
  it('is made in every breed, coat and white, and stands on the ground in every pose', () => {
    for (const breed of BREEDS) for (let coat = 0; coat < COATS[breed]; coat++) for (const mark of MARKS) {
      const b = new CrispHound({ breed, coat, mark, name: '' });
      if (coat || mark !== 'none') continue;
      for (const [k, p] of Object.entries(KEYS)) {
        if (typeof p !== 'object' || Array.isArray(p)) continue;
        b.set(p as KEYS.HP);
        for (const n of BODY) { const { x, y, z } = b.g[n].position; expect([x, y, z].every(Number.isFinite), `${breed} ${k} ${n}`).toBe(true); expect(y, `${breed} ${k} ${n}`).toBeGreaterThan(0.01); }
      }
    }
  });

  it('never slides a paw that is down, at a walk, a trot or a flat run', () => {
    for (const pace of [1, 3, 6]) {
      const w = new HoundWalk(), p = KEYS.newHound(), was: number[] = [], slips: number[] = [];
      for (let i = 0; i < 200; i++) {
        const z = (i * pace) / 60;
        w.move(0, z, 1, 1 / 60), w.pose(p);
        [p.fl, p.fr, p.hl, p.hr].forEach((f, j) => { const at = f[1] === 0 ? z + f[2] : NaN; if (i > 90 && !Number.isNaN(at) && !Number.isNaN(was[j])) slips.push(Math.abs(at - was[j])); was[j] = at; });
      }
      expect(slips.length, `pace ${pace}`).toBeGreaterThan(20);
      expect(Math.max(...slips), `pace ${pace}`).toBeLessThan(0.02);
    }
  });

  it('has a pose for whatever the room or its play says of it, and comes to each without a jump', () => {
    const b = new CrispHound(), m = new HoundMoves(), w = new HoundWalk(), says: [Partial<Hound>, HoundDo, number | null][] = [
      [{}, {}, null], [{ down: true }, {}, null], [{}, { mood: { sit: true, wag: true } }, null], [{}, { mood: { belly: true } }, null], [{}, { mood: { bow: true } }, null], [{}, { mood: { headDown: true, stick: true } }, null], [{}, { mood: { lift: 6 } }, null],
      [{ state: 'run', moving: true }, {}, null], [{ state: 'bite', t: 0.02 }, {}, null], [{ state: 'bite', t: 0.4 }, {}, null], [{ state: 'bite', pin: true }, {}, null], [{ state: 'fled', t: 0.05 }, {}, null], [{ state: 'fled', t: 0.6, moving: true }, {}, null], [{ moving: true }, {}, null], [{}, {}, 0.5],
      ...(['sniff', 'lie', 'scratch', 'shake'] as const).map((id): [Partial<Hound>, HoundDo, null] => [{}, { idle: { id, t: 0.8 } }, null]),
    ];
    let now = 1, last: THREE.Vector3 | null = null;
    for (const [d, o, fallen] of says) for (let i = 0; i < 30; i++) {
      now += 1 / 60;
      b.set(m.pose(dog(d), w, now, o, { tail: 0 }, fallen));
      const head = b.g.pel.position.clone();
      expect(Number.isFinite(head.x + head.y + head.z)).toBe(true);
      if (last) expect(head.distanceTo(last), JSON.stringify([d, o])).toBeLessThan(0.16);
      last = head;
    }
  });

  it('goes to stand over its Ranger when she falls, past her from the camera, and back to its own place', () => {
    const group = new THREE.Group(), all = new CrispHounds(group, { lights: null }), d = dog({ x: 0.8, y: 1.1 }), her = { h: { fy: -1 } as Hero, x: 0, y: 0 }, at = (now: number, down: boolean) => { all.begin(), all.put('d', undefined, { x: d.x, y: d.y, d, seed: 1, own: d }, now, 0, down ? her : undefined), all.end(); return group.children[0].position; };
    at(1, false);
    let far = 0, was = V().copy(at(1.02, false));
    for (let t = 1.04; t < 3; t += 0.02) { const p = V().copy(at(t, true)); far = Math.max(far, p.distanceTo(was)), (was = p); }
    expect(was.z).toBeLessThan(-0.4), expect(far).toBeLessThan(0.25);
    for (let t = 3; t < 5; t += 0.02) was = V().copy(at(t, false));
    expect(Math.hypot(was.x - d.x, was.z - d.y)).toBeLessThan(0.1);
    expect([d.x, d.y]).toEqual([0.8, 1.1]);
    all.begin(), all.end();
    expect(group.children.length).toBe(0);
  });
});
