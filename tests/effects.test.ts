/** The locked look's effects (src/client/three/effects/): the kit's sums, the pools' limits, and that off means nothing is made. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// (Some of what the painters import wants a page as it loads, for its address and its sprites: a plain one, no `?crisp`.)
vi.hoisted(() => {
  const ctx: object = new Proxy({}, { get: (_t, k) => (k === 'getImageData' || k === 'createImageData' ? (...a: number[]) => ({ data: new Uint8ClampedArray(a[a.length - 2] * a[a.length - 1] * 4) }) : () => ctx), set: () => true });
  Object.assign(globalThis, { location: { search: '' }, document: { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => ctx }), addEventListener: () => {} } });
});
import * as THREE from 'three';
import type { Fx } from '../src/client/fx';
import { magicFx } from '../src/client/fxmagic';
import { mageFx } from '../src/client/fxmage';
import { Effects, GROUND_MAX, SOLID_MAX } from '../src/client/three/effects/effects';
import { Facets } from '../src/client/three/effects/facets';
import { Kit, TWELVES, roll, stepOf } from '../src/client/three/effects/kit';
import { type Path, burstAt, fanAt, jumpTo, news, quickHit } from '../src/client/three/effects/news';
import { AT, along, slope } from '../src/client/three/effects/path';
import { FIRE, FROST, ICE, STORM } from '../src/client/three/effects/ramps';
import type { ArenaRoom } from '../src/sim/room';
import type { Bolt } from '../src/sim/types';

const cam = () => {
  const c = new THREE.PerspectiveCamera(46, 16 / 9, 1, 260);
  c.position.set(36, 7, 82.5), c.rotation.set(-0.2, 0, 0), c.updateMatrixWorld();
  return c;
};
const lights = () => ({ group: new THREE.Group(), amb: new THREE.AmbientLight(0xffffff, 2), sky: new THREE.DirectionalLight(0xffffff, 2) });
const bolt = (o: Partial<Bolt>): Bolt => ({ id: 1, owner: 'me', kind: 'spark', x: 36, y: 64, dx: 0, dy: -1, speed: 17, range: 9, travelled: 4, burst: 0, el: 'fire', traits: [], hit: [], state: 'fly', ...o }) as unknown as Bolt;
const room = (o: object = {}) => ({ time: 0, map: { w: 80, h: 80 }, heroes: [{ id: 'me', x: 36, y: 68 }], enemies: [], bolts: [], javelins: [], zones: [], smokes: [], slicks: [], ...o }) as unknown as ArenaRoom;
const path = (o: Partial<Path> = {}): Path => ({ x: 10, y: 1, z: 10, g: 0, dx: 1, dz: 0, ox: 0, oy: 0, oz: 0, flew: 5, speed: 20, range: 0, seed: 3, ...o });
/** A frame of it, and how many facets it took. */
const frame = (e: Effects, r: ArenaRoom, now: number) => {
  e.begin(r, now, cam(), 720, lights(), { x: 36, z: 68 });
  for (const b of r.bolts) e.bolt(b, 0);
  e.streams((_k, x, y) => [x, y]), e.finish();
  return [e.solid.n, e.ground.n];
};
/** The lists an event paints into (fx.ts itself wants a page: its sprites). */
const paper = () => {
  const f = { parts: [] as object[], rings: [] as object[], arcs: [] as object[], flashes: [] as object[], texts: [] as string[], shake: 0, say: (_x: number, _y: number, s: string) => f.texts.push(s), crater: () => {}, debris: () => {}, burst: (_x: number, _y: number, n: number) => { for (let i = 0; i < n; i++) f.parts.push({}); } };
  return f as typeof f & Fx;
};
const clear = () => { news.drawn = -1e9, news.strikes.length = 0; };
beforeEach(clear), afterEach(clear);

describe('off', () => {
  it('makes nothing, and every old effect is painted as it was', () => {
    expect(Effects.make(2, 0.75, false)).toBeNull();
    expect(Effects.make(2, 0.75)).toBeNull(); // (No `?crisp` here.)
    const fx = paper();
    magicFx(fx, { k: 'burst', x: 5, y: 5, r: 1.2, el: 'fire' }, 80, 80);
    expect([fx.parts.length, fx.rings.length]).toEqual([36, 1]);
    magicFx(fx, { k: 'shock', x: 5, y: 5, x2: 7, y2: 5 }, 80, 80);
    expect(fx.arcs).toHaveLength(1);
    mageFx(fx, { k: 'spell', what: 'coldblast', x: 5, y: 5, dx: 0, dy: -1, r: 4, el: 'frost', big: false } as never, 80, 80);
    expect(fx.parts.length).toBeGreaterThan(70);
    expect(news.strikes).toHaveLength(0);
  });
});

describe('on', () => {
  it('takes the squares, rings and lines away and keeps the light and the shake', () => {
    news.drawing();
    const fx = paper();
    magicFx(fx, { k: 'burst', x: 5, y: 5, r: 1.2, el: 'fire' }, 80, 80);
    magicFx(fx, { k: 'shock', x: 5, y: 5, x2: 7, y2: 5 }, 80, 80);
    mageFx(fx, { k: 'spell', what: 'coldblast', x: 5, y: 5, dx: 0, dy: -1, r: 4, el: 'frost', big: true } as never, 80, 80);
    expect([fx.parts.length, fx.rings.length, fx.arcs.length]).toEqual([0, 0, 0]);
    expect(fx.flashes).toHaveLength(3);
    expect(fx.shake).toBeGreaterThanOrEqual(3);
    // At the room's own size: the reach on the event, the wider arc of the big one.
    expect(news.strikes.filter((s) => s.live).map((s) => [s.kind, s.r, s.arc])).toEqual([['burst', 1.2, 0], ['jump', 0, 0], ['fan', 4, 100]]);
  });
  it('a burst of no element is a bomb, as wide as the room judged it', () => {
    news.drawing();
    const fx = paper();
    magicFx(fx, { k: 'burst', x: 5, y: 5, r: 2, el: '' }, 80, 80);
    expect(fx.parts.length).toBe(0);
    expect(news.strikes.filter((s) => s.live).map((s) => [s.kind, s.r])).toEqual([['blast', 2]]);
  });
  it('steam, a flare and ice shattering keep their word and lose their squares', () => {
    news.drawing();
    const fx = paper();
    for (const k of ['steam', 'flare', 'shatter'] as const) magicFx(fx, { k, x: 5, y: 5 }, 80, 80);
    expect([fx.parts.length, fx.rings.length, fx.texts]).toEqual([0, 0, ['STEAM', 'FLARE', 'SHATTER']]);
    expect(news.strikes.filter((s) => s.live).map((s) => s.kind)).toEqual(['steam', 'flare', 'shatter']);
  });
  it('one strike a landing: the hits inside a burst add none', () => {
    news.drawing();
    burstAt('fire', 5, 5, 1.2), quickHit('fire', 5.5, 5), quickHit('fire', 4.4, 5.3), quickHit('frost', 5, 5);
    expect(news.strikes.filter((s) => s.live).map((s) => s.kind + s.el)).toEqual(['burstfire', 'quickfrost']);
  });
});

describe('what is drawn', () => {
  it('everything thrown and shot; a spell of no element stays with the old drawing', () => {
    const e = new Effects(), r = room();
    e.begin(r, 1, cam(), 720, lights(), { x: 36, z: 68 });
    expect((['spark', 'lance', 'arrow'] as const).map((kind) => e.bolt(bolt({ kind, el: 'frost' }), 0))).toEqual([true, true, true]);
    expect((['bolt', 'knife', 'dart', 'net'] as const).every((kind) => e.bolt(bolt({ kind, el: '' }), 0))).toBe(true);
    expect((['orb', 'spark'] as const).some((kind) => e.bolt(bolt({ id: 9, kind, el: '' }), 0))).toBe(false);
  });
  it('a shadow lies on the ground under everything that flies', () => {
    for (const b of [bolt({}), bolt({ kind: 'lance', el: 'frost' }), bolt({ el: 'storm' }), bolt({ kind: 'arrow', el: '' })]) {
      const [solid, ground] = frame(new Effects(), room({ bolts: [b] }), 1);
      expect(solid).toBeGreaterThan(8), expect(ground).toBeGreaterThan(1);
    }
  });
  it('stays in its pools at the worst a party can do, and draws in two', () => {
    const e = new Effects(), ids = [0, 1, 2, 3], r = room({ bolts: ids.map((i) => bolt({ id: i + 1, x: 34 + i, burst: 3.2 })), heroes: ids.map((i) => ({ id: 'h' + i, x: 34 + i, y: 68 })) });
    let most = 0, low = 0;
    frame(e, r, 1);
    for (const i of ids) burstAt('fire', 32 + i * 3, 60, 3.2);
    fanAt(36, 68, 0, -1, 5.2, 100), fanAt(38, 68, 0, -1, 5.2, 100);
    for (let i = 0; i < 6; i++) jumpTo(36 + i, 66 - i, 37 + i, 64 - i);
    r.bolts.length = 0;
    for (let i = 1; i < 60; i++) {
      const [a, b] = frame(e, r, 1 + i / 30);
      (most = Math.max(most, a)), (low = Math.max(low, b));
    }
    expect(most).toBeLessThanOrEqual(SOLID_MAX), expect(low).toBeLessThanOrEqual(GROUND_MAX);
    expect(most + low).toBeLessThanOrEqual(6000);
    expect(e.group.children).toHaveLength(2);
  });
  it('everything ends: nothing is left four seconds after', () => {
    const e = new Effects(), r = room();
    frame(e, r, 1);
    burstAt('fire', 36, 60, 2.4), fanAt(36, 68, 0, -1, 4, 70), jumpTo(36, 66, 37, 62), quickHit('storm', 40, 60);
    expect(frame(e, r, 1.02)[0]).toBeGreaterThan(300);
    frame(e, r, 4.6);
    expect(frame(e, r, 4.7)).toEqual([0, 0]);
    expect(e.solid.mesh.visible).toBe(false);
  });
});

describe("a goblin's arrow", () => {
  /** An arrow by itself: its shaft 4 facets, its head 4, its feathers 6. */
  const ARROW = 14;
  const shot = (o: object = {}) => ({ kind: 'shot', t: 1.0, windup: 1, active: 0.08, recover: 0.7, dx: 0, dy: 1, ox: 36, oy: 58, range: 8, arc: 7, radius: 0, cx: 0, cy: 0, done: true, ...o });
  const run = (a: object, heroY: number, act = 'idle') => {
    const e = new Effects(), foe = { id: 7, x: 36, y: 58, act: 'attack', attack: a }, r = room({ enemies: [foe], heroes: [{ id: 'me', x: 36, y: heroY, act }] });
    return [0, 0.04, 0.2, 1, 2].map((t) => frame(e, r, 1 + t)[0]);
  };
  it('flies the line in the time the room takes, and stands where it missed', () => {
    const [a, b, c, d, gone] = run(shot(), 70);
    expect(d).toBe(ARROW);
    expect([a, b, c, d].every((n) => n >= ARROW)).toBe(true);
    expect(gone).toBe(0);
  });
  it('stops at the hero the room says it covers, and goes past one rolling', () => {
    expect(run(shot(), 62)[3]).toBe(0);
    expect(run(shot(), 62, 'roll')[3]).toBe(ARROW);
  });
  it('nothing before it is loosed', () => {
    expect(run(shot({ t: 0.5 }), 70)).toEqual([0, 0, 0, 0, 0]);
  });
});

describe('the kit', () => {
  it('a pool past its size drops what is over, and makes no more room', () => {
    const f = new Facets(4, false, 0);
    f.begin();
    for (let i = 0; i < 9; i++) f.tri(0, 0, 0, 1, 0, 0, 0, 1, 0, 0xffffff);
    f.end();
    expect(f.n).toBe(4);
    expect((f.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount).toBe(4);
  });
  it('shapes change twelve times a second, not between', () => {
    expect(TWELVES).toBe(12);
    expect([1, 1.04, 1.08].map(stepOf)).toEqual([12, 12, 12]);
    expect(stepOf(1 + 1 / 12)).toBe(13);
  });
  it('rolls are steady and from 0 to 1', () => {
    for (let i = 0; i < 200; i++) expect(roll(i, 3)).toBeGreaterThanOrEqual(0), expect(roll(i, 3)).toBeLessThan(1), expect(roll(i, 3)).toBe(roll(i, 3));
  });
  it('leaves the hand and comes in to where the room says it is', () => {
    const p = path({ ox: 0.5, oy: 1.2, oz: 0.1, flew: 8 });
    along(p, 0);
    expect([AT.x, AT.y, AT.z].map((v) => +v.toFixed(3))).toEqual([2.5, 2.2, 10.1]);
    along(p, 8);
    expect([AT.x, AT.y, AT.z]).toEqual([10, 1, 10]);
  });
  it('an arrow comes down over its range and points the way it goes', () => {
    const p = path({ range: 15, flew: 15, y: 1.15 });
    along(p, 15);
    expect(AT.y).toBeCloseTo(0.15);
    expect(slope(p, 14)).toBeLessThan(slope(p, 2));
    expect(slope(p, 2)).toBeLessThan(0);
  });
  it('a flame ends in a point in every one of its tones', () => {
    const f = new Facets(200, false, 0), k = new Kit(f, new Facets(1, true, 0));
    k.look(cam(), 720), f.begin();
    for (let i = 0; i < 7; i++) k.P.set([36, i * 0.1, 64], i * 3), (k.W[i] = i < 6 ? 0.1 : 0);
    k.ribbon(7, [1, 2, 3, 4]);
    // (6, 5, 4 and 3 lengths of two facets, the last of each only one: a blunt end would take both.)
    expect(f.n).toBe(11 + 9 + 7 + 5);
  });
  it('a thing left standing ducks out of a telegraph', () => {
    const k = new Kit(new Facets(1, false, 0), new Facets(1, true, 0));
    k.tele.set([10, 10, 2]), (k.teles = 1);
    expect(k.clear(11, 10)).toBeLessThan(0.3);
    expect(k.clear(14, 10)).toBe(1);
  });
  it('every ramp runs from its dark edge to its hot heart', () => {
    const lum = (h: number) => (h >> 16) * 0.3 + ((h >> 8) & 255) * 0.59 + (h & 255) * 0.11;
    for (const r of [FIRE, FROST, ICE, STORM]) {
      for (let i = 1; i < r.length; i++) expect(lum(r[i])).toBeGreaterThan(lum(r[i - 1]));
      expect(lum(r[r.length - 1])).toBeGreaterThan(240);
      expect(lum(r[0])).toBeLessThan(80);
    }
  });
});
