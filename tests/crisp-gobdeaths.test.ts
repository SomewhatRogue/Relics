import { describe, expect, it, vi } from 'vitest';
import type { Enemy } from '../src/sim/types';
import { KITS, type GobSort } from '../src/client/three/crisp/gobarms';
import { Dead, deadLook } from '../src/client/three/crisp/crispdead';
import { CrispGoblin } from '../src/client/three/crisp/crispgobbody';
import { Fallen } from '../src/client/three/crisp/crispfallen';
import { CrispGob } from '../src/client/three/crisp/gobone';
import { endOf, looseOf, lookOf, type Look } from '../src/client/three/crisp/gobdeaths';
import { hullOf, points } from '../src/client/three/crisp/gobpieces';
import { WAYS } from '../src/client/three/crisp/gobways';

vi.mock('../src/client/three/camera3d', () => ({ PITCH: 0.64 }));
vi.mock('../src/client/three/crisp/crispon', () => ({ CRISP: true, CRISP_LAYER: 5, UNDRAWN_LAYER: 6, GRID: { ppu: 20, ox: 0, oy: 0 } }));

// How a crisp goblin dies (crisp/gobdeaths.ts): by what killed it, down on the ground and nothing left standing or in the air.
const SORTS = Object.keys(KITS) as GobSort[];
const LOOKS: Look[] = ['halve', 'behead', 'opened', 'through', 'burn', 'burst', 'crush', 'carried', 'ice', 'fall', 'drop'];
const fallen = (s: GobSort, look: Look, way: 1 | -1, id: number, floor = (_x: number, _z: number) => 0) => {
  const b = new CrispGoblin(s), f = new Fallen(b, s, look, way, WAYS[s].stand[0][1], id, floor);
  for (let t = 0; t < 3; t += 1 / 30) f.at(t);
  return f;
};
/** The highest and lowest of some bones. */
const span = (b: CrispGoblin, names: readonly string[]) => { let lo = 9, hi = -9; points(b.g, hullOf(b.shape), names, (p) => ((lo = Math.min(lo, p.y)), (hi = Math.max(hi, p.y)))); return [lo, hi]; };

describe('crisp goblin deaths', () => {
  it('keeps a death for one off the screen and back, and never gives it to another with the same number', () => {
    const dead = new Dead({ lights: null }), e = (death: string, actT: number) => ({ id: 7, kind: 'scrapper', act: 'dead', death, corpse: '', actT, actDur: 5, x: 3, y: 4, fx: 0, fy: 1, hitAt: -9 }) as unknown as Enemy;
    const draw = (q: Enemy) => dead.draw(new CrispGob('', ''), q, deadLook(q, dead.known(q))!, 3, 0, 4, q.actT, q.actT, () => 0, true);
    for (const u of [0, 0.5, 1]) draw(e('halve', u));
    expect(dead.known(e('halve', 1.5))).toBe('halve');
    expect(dead.known(e('burn', 0))).toBe(undefined);
    draw(e('burn', 0));
    expect(dead.known(e('burn', 0.1))).toBe('burn');
  });

  it('goes by what the room says killed it, and what struck it', () => {
    const e = (death: string, more = {}) => ({ kind: 'scrapper', act: 'dead', death, corpse: '', ...more }) as unknown as Enemy;
    for (const k of ['halve', 'behead', 'opened', 'burn'] as const) expect(lookOf(e(k), 'sword')).toBe(k);
    expect([lookOf(e('burst'), 'mace'), lookOf(e('burst'), 'flail'), lookOf(e('burst'), 'keg'), lookOf(e('burst'), 'sword')]).toEqual(['crush', 'crush', 'burst', 'burst']);
    expect([lookOf(e('fall'), 'spear'), lookOf(e('fall'), 'arrow'), lookOf(e('fall'), 'sword'), lookOf(e('fall'), 'poison', false), lookOf(e('shatter'))]).toEqual(['through', 'carried', 'fall', 'drop', 'ice']);
    expect([lookOf(e('drown')), lookOf(e('fall', { eaten: true })), lookOf(e('burn', { ashed: true })), lookOf(e('', { escaped: true }))]).toEqual([null, null, null, null]);
    expect(lookOf(e('fall', { corpse: 'pinned' }))).toBe('pinned');
  });

  it('ends with all of it down and touching the ground, every sort, every way', () => {
    for (const s of SORTS) for (const look of LOOKS) for (const way of [1, -1] as const) {
      const f = fallen(s, look, way, 5), b = f.body, what = `${s || 'knife'} ${look} ${way}`;
      expect(f.still, what).toBe(true);
      for (const p of f.pieces) { const [lo, hi] = span(b, p.names); expect(Math.abs(lo), `${what} ${p.names[0]} on the ground`).toBeLessThan(0.02); expect(hi, `${what} ${p.names[0]} lies`).toBeLessThan(p.names[0] === 'hd' ? 0.9 : 0.56); }
      if (look === 'burst' || look === 'ice') continue;
      const off = new Set(f.pieces.flatMap((p) => p.names)), trunk = f.end.top ? [['pel'], ['ch', 'hd']] : [['pel', 'ch', 'hd']];
      for (const t of trunk) {
        const [lo, hi] = span(b, t.filter((n) => !off.has(n))); expect(Math.abs(lo), `${what} ${t[0]} on the ground`).toBeLessThan(0.06);
        // (A butcher on its back is a hill, and has its spurs under it.)
        expect(hi, `${what} ${t[0]} lies`).toBeLessThan(s === 'butcher' ? 1.05 : 0.9);
      }
    }
  });

  it('lies on the ground there is, not on a level with where it stood', () => {
    const hill = (x: number, z: number) => 0.2 * z + 0.1 * x;
    const f = fallen('shield', 'burst', -1, 3, hill);
    for (const p of f.pieces) expect(span(f.body, p.names)[0] - hill(p.now.x, p.now.z), p.names[0]).toBeCloseTo(0, 1);
  });

  it('is down in half a second and still in two, never on its feet after one', () => {
    for (const s of SORTS) for (const look of LOOKS) for (let r = 0; r < 4; r++) {
      const end = endOf(look, -1, r, s === 'heavy');
      expect(end.still, look).toBeLessThan(2.1);
      const on = end.body.filter(([t]) => t >= 1.75);
      for (const [, p] of on) if (p !== '*') expect(p.pel[1], `${look} ${r}`).toBeLessThan(0.3);
    }
  });

  it('drops what it carries by itself, unless the arm goes with it', () => {
    for (const look of LOOKS) {
      const names = looseOf(look, -1, 0, false).map(([n]) => n);
      expect(names.some((n) => n.length === 1 && n[0] === 'kn') || names.some((n) => n[0] === 'uaR' && n.includes('kn')), look).toBe(true);
      for (const g of ['bd', 'bw', 'sk']) expect(names.some((n) => n[0] === g), `${look} ${g}`).toBe(true);
    }
  });

  it('gives its body back whole for the next goblin to wear', () => {
    const b = fallen('heavy', 'crush', -1, 2).body, fresh = new CrispGoblin('heavy');
    b.whole();
    for (const n of ['hd', 'ch', 'pel', 'eyR']) expect(b.g[n].scale.distanceTo(fresh.g[n].scale), n).toBeLessThan(1e-6);
    expect(b.root.children.length).toBe(fresh.root.children.length);
  });
});
