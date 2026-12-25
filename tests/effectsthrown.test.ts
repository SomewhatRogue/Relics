/** Everything thrown in the locked look (src/client/three/effects/): where it is, what it does when it lands, and that the room alone says so. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.hoisted(() => {
  const ctx: object = new Proxy({}, { get: (_t, k) => (k === 'getImageData' || k === 'createImageData' ? (...a: number[]) => ({ data: new Uint8ClampedArray(a[a.length - 2] * a[a.length - 1] * 4) }) : () => ctx), set: () => true });
  Object.assign(globalThis, { location: { search: '' }, document: { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => ctx }), addEventListener: () => {} } });
});
import * as THREE from 'three';
import type { Fx } from '../src/client/fx';
import { foeFx } from '../src/client/fxfoes';
import { skillFx } from '../src/client/fxskills';
import { weakFx } from '../src/client/fxweak';
import { Effects, GROUND_MAX, SOLID_MAX } from '../src/client/three/effects/effects';
import { landed, news } from '../src/client/three/effects/news';
import { AT, lob, loft } from '../src/client/three/effects/path';
import { HALF } from '../src/client/three/effects/things';
import { VOLLEY } from '../src/shared/tuning';
import type { ArenaRoom } from '../src/sim/room';
import type { Bolt } from '../src/sim/types';

const cam = () => { const c = new THREE.PerspectiveCamera(64, 0.46, 1, 260); c.position.set(36, 5.7, 81), c.updateMatrixWorld(); return c; };
const lights = () => ({ group: new THREE.Group(), amb: new THREE.AmbientLight(0xffffff, 2), sky: new THREE.DirectionalLight(0xffffff, 2) });
type Any = Record<string, unknown>;
const bolt = (o: Any): Bolt => ({ id: 1, owner: 'me', kind: 'knife', x: 36, y: 64, dx: 0, dy: -1, speed: 24, range: 10, travelled: 3.5, burst: 0, el: '', traits: [], hit: [], state: 'fly', sx: 36, sy: 68, tx: 36, ty: 63, t: 0, flight: 0, ...o }) as unknown as Bolt;
const foe = (o: Any = {}) => ({ id: 7, kind: 'scrapper', x: 36, y: 62, fx: 0, fy: 1, radius: 0.3, act: 'idle', actT: 0, attack: null, snareUntil: 0, ...o });
const room = (o: Any = {}) => ({ time: 5, map: { w: 80, h: 80 }, heroes: [{ id: 'me', x: 36, y: 68, fx: 0, fy: -1, act: 'idle' }], enemies: [], bolts: [], javelins: [], zones: [], smokes: [], slicks: [], ...o }) as unknown as ArenaRoom;
const frame = (e: Effects, r: ArenaRoom, now: number): [number, number] => {
  e.begin(r, now, cam(), 980, lights(), { x: 36, z: 68 });
  for (const b of r.bolts) e.bolt(b, 0);
  for (const j of r.javelins) e.javelin(j);
  e.streams((_k, x, y) => [x, y]), e.finish();
  return [e.solid.n, e.ground.n];
};
/** Every corner drawn standing or flying, x y z over and over. */
const corners = (e: Effects) => (e.solid as unknown as { pos: Float32Array }).pos.subarray(0, e.solid.n * 9);
const low = (e: Effects) => { let y = 99; const p = corners(e); for (let i = 1; i < p.length; i += 3) y = Math.min(y, p[i]); return y; };
const middle = (e: Effects) => { let x = 0, z = 0; const p = corners(e), n = p.length / 3; for (let i = 0; i < p.length; i += 3) (x += p[i] / n), (z += p[i + 2] / n); return [x, z]; };
const kinds = () => news.strikes.filter((s) => s.live).map((s) => s.kind);
const clear = () => { news.drawn = -1e9, (news.strikes.length = 0), news.boards.fill(99); };
beforeEach(clear), afterEach(clear);

describe('things with a point', () => {
  it('each flies over its own shadow, and stands where it comes down till the room takes it', () => {
    for (const kind of ['knife', 'dart', 'bolt', 'arrow']) {
      clear();
      const e = new Effects(), r = room({ bolts: [bolt({ kind })] });
      const [solid, ground] = frame(e, r, 1);
      expect(solid, kind).toBeGreaterThan(8), expect(ground, kind).toBe(2);
      Object.assign(r.bolts[0], { state: 'stuck', travelled: 10, y: 57.5 });
      frame(e, r, 1.1);
      expect(frame(e, r, 2)[0], kind).toBeGreaterThan(5);
      expect(low(e), kind).toBeLessThan(0.08);
      r.bolts.length = 0;
      frame(e, r, 2.1);
      expect(frame(e, r, 4)[0], kind).toBe(0);
    }
  });
  it('is drawn between the room\'s ticks, never ahead of them', () => {
    const e = new Effects(), r = room({ bolts: [bolt({ kind: 'bolt', travelled: 3 })] });
    const f = (now: number) => (frame(e, r, now), (e as unknown as { flights: { all: { on: boolean; z: number }[] } }).flights.all.find((q) => q.on)!.z);
    f(1), Object.assign(r.bolts[0], { travelled: 4, y: 63 });
    expect(f(1.001)).toBeCloseTo(64, 1);
    const half = f(1.018);
    expect(half).toBeGreaterThan(63.2), expect(half).toBeLessThan(63.8);
    expect(f(1.05)).toBeCloseTo(63, 3);
  });
  it('a dart is a hand long, a javelin as long as a man', () => {
    expect(HALF.dart * 2).toBeLessThan(0.4), expect(HALF.knife * 2).toBeLessThan(0.5);
    expect(HALF.javelin * 2).toBeGreaterThan(2), expect(HALF.heart).toBeGreaterThan(HALF.arrow);
  });
  it('gone short of the ground it is in whoever was next on its line, goes where they go, and drops when they die', () => {
    const e = new Effects(), g = foe(), r = room({ bolts: [bolt({ y: 62.5, travelled: 5 })], enemies: [g] });
    frame(e, r, 1), (r.bolts.length = 0), frame(e, r, 1.03);
    frame(e, r, 1.4);
    expect(e.solid.n).toBeGreaterThan(5);
    expect(middle(e)[1]).toBeGreaterThan(62), expect(middle(e)[1]).toBeLessThan(63);
    (g.x = 40), (g.y = 60), frame(e, r, 1.5);
    expect(middle(e)[0]).toBeGreaterThan(39);
    (g.act = 'dead'), frame(e, r, 1.6), frame(e, r, 1.7);
    expect(low(e)).toBeGreaterThan(0.5);
    // (Let go of with a little lift, it takes 0.55 s to fall, hops once, and lies there.)
    frame(e, r, 2.5), expect(low(e)).toBeLessThan(0.1);
    frame(e, r, 4);
    expect(frame(e, r, 4.1)[0]).toBe(0);
  });
  it('a shield turns it: it is knocked down, not into anyone', () => {
    const e = new Effects(), r = room({ bolts: [bolt({ y: 62.6, travelled: 5 })], enemies: [foe({ variant: 'shield' })] });
    frame(e, r, 1), (r.bolts.length = 0), news.board(36, 62), frame(e, r, 1.03);
    expect(kinds()).toContain('board');
    expect((e.lodged as unknown as { all: { on: boolean }[] }).all.some((s) => s.on)).toBe(false);
    frame(e, r, 1.9);
    expect(low(e)).toBeLessThan(0.2), expect(middle(e)[1]).toBeGreaterThan(62.4);
  });
  it('through someone and on: a mark where it went through, and it flies', () => {
    const e = new Effects(), r = room({ bolts: [bolt({ kind: 'bolt' })], enemies: [foe()] });
    frame(e, r, 1), r.bolts[0].hit.push(7), frame(e, r, 1.02);
    expect(kinds()).toContain('nick'), expect(e.ground.n).toBe(2);
  });
});

describe('lobs', () => {
  it('leave the hand, come down on their spot, and go higher the further', () => {
    const a = { x0: 1, y0: 1.7, z0: 1, x1: 6, y1: 0.1, z1: 1, up: loft(5) };
    lob(a, 0), expect([AT.x, AT.y]).toEqual([1, 1.7]);
    lob(a, 1), expect(AT.x).toBe(6), expect(AT.y).toBeCloseTo(0.1);
    lob(a, 0.4), expect(AT.y).toBeGreaterThan(1.7);
    expect(lob(a, 0.05)).toBeGreaterThan(0), expect(lob(a, 0.95)).toBeLessThan(0);
    expect(loft(9)).toBeGreaterThan(loft(3));
  });
  it('a smoke bomb marks where it will land, and breaks there', () => {
    const e = new Effects(), r = room({ bolts: [bolt({ kind: 'flask', potion: 'smoke', smokeR: 2.4, t: 0.2, flight: 0.45, speed: 0 })] });
    expect(frame(e, r, 1)[1]).toBeGreaterThan(20);
    (r.bolts.length = 0), frame(e, r, 1.03);
    expect(news.strikes.filter((s) => s.live).map((s) => [s.kind, s.x, s.z])).toEqual([['pop', 36, 63]]);
  });
  it('a cloud stands as long as the room says, and ducks out of a telegraph', () => {
    const e = new Effects(), r = room({ smokes: [{ x: 36, y: 62, until: 9, r: 2.4 }] }), high = () => { let y = 0; const p = corners(e); for (let i = 1; i < p.length; i += 3) y = Math.max(y, p[i]); return y; };
    frame(e, r, 1), frame(e, r, 1.5);
    const free = high();
    (r.enemies as unknown[]).push(foe({ x: 60, act: 'attack', attack: { kind: 'slam', t: 0.1, windup: 1, cx: 36, cy: 62, radius: 4 } }));
    frame(e, r, 1.52);
    expect(high()).toBeLessThan(free * 0.6);
    (r.smokes.length = 0), (r.enemies.length = 0);
    expect(frame(e, r, 1.6)[0]).toBe(0);
  });
});

describe('nets, the volley and the light', () => {
  it('a net is over who the room has in it, or else on the ground, never both', () => {
    for (const held of [true, false]) {
      clear();
      const e = new Effects(), r = room({ bolts: [bolt({ kind: 'net', burst: 1.3 })], enemies: [foe()] });
      expect(frame(e, r, 1)[0]).toBeGreaterThan(60);
      (r.bolts.length = 0), Object.assign(r.enemies[0], { snareUntil: held ? 7 : 0, y: held ? 64 : 40 }), frame(e, r, 1.03);
      expect(kinds().includes('net')).toBe(!held), expect(e.solid.n).toBeGreaterThan(60);
    }
  });
  it('a friend in a net has it over them, but not one hoisted by the ankle', () => {
    const e = new Effects(), r = room();
    Object.assign(r.heroes[0], { netUntil: 8 });
    expect(frame(e, r, 1)[0]).toBeGreaterThan(60);
    Object.assign(r.heroes[0], { hoisted: true });
    expect(frame(e, r, 1.1)[0]).toBe(0);
  });
  it('the volley\'s arrows come down on the moments the room judges, not before', () => {
    const e = new Effects(), at = 10, r = room({ zones: [{ kind: 'volley', x: 36, y: 62, r: VOLLEY.radius, at, next: at, until: at + VOLLEY.time, owner: 'nobody' }] });
    const t = (time: number) => (Object.assign(r, { time }), frame(e, r, time), frame(e, r, time + 0.034), e.solid.n);
    expect(t(at - 0.6)).toBe(0), expect(e.ground.n).toBeGreaterThan(20);
    expect(t(at - 0.15)).toBeGreaterThan(20), expect(low(e)).toBeGreaterThan(2);
    t(at + 0.06), expect(low(e)).toBeLessThan(0.05);
    expect(t(at + VOLLEY.time + 0.7)).toBe(0);
  });
  it('a smite falls on its spot as wide as it was judged, and a perfect one is greater', () => {
    for (const holy of [true, false]) {
      clear();
      const e = new Effects(), r = room({ bolts: [bolt({ kind: 'smite', x: 36, y: 61, tx: 36, ty: 61, t: 0.1, flight: 0.35, burst: 1.3, holy })] });
      expect(frame(e, r, 1)[1]).toBeGreaterThan(20);
      (r.bolts.length = 0), frame(e, r, 1.03);
      expect(news.strikes.filter((s) => s.live).map((s) => [s.kind, s.z, s.r, s.weak])).toEqual([['smite', 61, 1.3, !holy]]);
    }
  });
});

describe('what goblins throw', () => {
  const throws = (a: Any) => ({ ox: 36, oy: 60, dx: 0, dy: 1, t: 0, windup: 0.9, active: 0.1, recover: 1, range: 0, arc: 0, radius: 1, cx: 36, cy: 66, ...a });
  /** Its wind-up played through to `end` at the room's pace. */
  const play = (e: Effects, r: ArenaRoom, end: number, from = 0) => { for (let i = Math.round(from * 30); i <= Math.round(end * 30); i++) Object.assign(r.enemies[0].attack!, { t: i / 30 }), frame(e, r, 1 + i / 30); };
  it('a pot comes down on its spot as the wind-up ends, and breaks there', () => {
    const e = new Effects(), r = room({ enemies: [foe({ y: 60, act: 'attack', attack: throws({ kind: 'lob', pot: true }) })] });
    play(e, r, 0.86);
    expect(kinds()).toEqual([]), expect(middle(e)[1]).toBeGreaterThan(63.5);
    play(e, r, 0.94, 0.9);
    expect(news.strikes.filter((s) => s.live).map((s) => [s.kind, s.x, s.z])).toEqual([['spill', 36, 66]]);
  });
  it('a stone goes to the hero on its line by the time the blow is judged, or on along the ground', () => {
    for (const hit of [true, false]) {
      clear();
      const e = new Effects(), r = room({ enemies: [foe({ y: 60, act: 'attack', attack: throws({ kind: 'shot', stone: true, windup: 0.75, range: 7, arc: 6 }) })] });
      Object.assign(r.heroes[0], { x: hit ? 36 : 44, y: 65 });
      play(e, r, 0.8);
      expect(kinds()).toEqual(hit ? ['nick'] : []);
      expect(middle(e)[1]).toBeGreaterThan(hit ? 63.5 : 66);
    }
  });
  it('cut off before it is thrown, it is dropped, and nothing breaks where it was going', () => {
    const e = new Effects(), r = room({ enemies: [foe({ y: 60, act: 'attack', attack: throws({ kind: 'lob' }) })] });
    play(e, r, 0.6), Object.assign(r.enemies[0], { act: 'stunned', attack: null });
    frame(e, r, 1.8), frame(e, r, 1.83);
    expect(kinds()).toEqual([]), expect(e.solid.n).toBeGreaterThan(0);
    frame(e, r, 5);
    expect(frame(e, r, 5.1)).toEqual([0, 0]);
  });
});

describe('on every screen', () => {
  const busy = () => room({
    heroes: [0, 1, 2, 3].map((i) => ({ id: 'h' + i, x: 34 + i, y: 68, fx: 0, fy: -1, act: 'idle' })),
    enemies: Array.from({ length: 12 }, (_, i) => foe({ id: i + 1, x: 31 + i, y: 60, snareUntil: i < 5 ? 9 : 0, act: i > 8 ? 'attack' : 'idle', attack: i > 8 ? { kind: 'lob', pot: true, t: 0.7, windup: 0.9, active: 0.1, recover: 1, dx: 0, dy: 1, ox: 31 + i, oy: 60, range: 0, arc: 0, radius: 1, cx: 36, cy: 66 } : null })),
    bolts: [...Array.from({ length: 14 }, (_, i) => bolt({ id: i + 1, owner: 'h' + (i % 4), x: 30 + i })), bolt({ id: 40, owner: 'h1', kind: 'flask', potion: 'smoke', smokeR: 2.4, t: 0.2, flight: 0.45 }), bolt({ id: 41, owner: 'h2', kind: 'net', burst: 1.3 }), bolt({ id: 42, owner: 'h3', kind: 'smite', t: 0.2, flight: 0.35, burst: 1.3 })],
    javelins: [{ id: 1, owner: 'h0', x: 35, y: 63, dx: 0, dy: -1, state: 'fly', travelled: 4, enemy: 0, hit: [], el: 'fire' }],
    zones: [{ kind: 'volley', x: 36, y: 58, r: 2.2, at: 4, next: 5, until: 6.4, owner: 'h1' }], smokes: [{ x: 33, y: 62, until: 9, r: 2.4 }, { x: 39, y: 62, until: 9, steam: true, r: 2 }],
  });
  it('a friend sent the room draws the very same', () => {
    const mine = new Effects(), theirs = new Effects(), r = busy(), sent = JSON.parse(JSON.stringify(r)) as ArenaRoom;
    expect(frame(mine, r, 1)).toEqual(frame(theirs, sent, 1));
    expect(Array.from(corners(mine))).toEqual(Array.from(corners(theirs)));
  });
  it('the busiest moment keeps to the pools and to two draws', () => {
    const e = new Effects(), r = busy();
    frame(e, r, 1);
    for (let i = 0; i < 4; i++) landed('blast', 33 + i, 60, 2), landed('flare', 32 + i, 62), landed('shatter', 32 + i, 63), landed('steam', 38 + i, 63), landed('spill', 40, 60 + i, 1);
    let most = 0, ground = 0;
    for (let i = 1; i < 30; i++) { const [a, b] = frame(e, r, 1 + i / 30); (most = Math.max(most, a)), (ground = Math.max(ground, b)); }
    expect(most).toBeLessThanOrEqual(SOLID_MAX), expect(ground).toBeLessThanOrEqual(GROUND_MAX);
    expect(e.group.children).toHaveLength(2);
  });
  it('off, every event is painted as it was', () => {
    const f = { parts: 0, texts: [] as string[], rings: [], flashes: [], arcs: [], shake: 0, say: (_x: number, _y: number, s: string) => f.texts.push(s), burst: (_x: number, _y: number, n: number) => (f.parts += n) }, fx = f as unknown as Fx;
    const all = () => ((f.parts = 0), weakFx(fx, { k: 'deflect', x: 5, y: 5 }, 80, 80), foeFx(fx, { k: 'impact', x: 5, y: 5, kind: 'net' }, 80, 80), foeFx(fx, { k: 'oilup', x: 5, y: 5 }, 80, 80), skillFx(fx, { k: 'arrowfall', x: 5, y: 5 }, 80, 80), skillFx(fx, { k: 'knives', x: 5, y: 5 }, 80, 80), f.parts);
    expect(all()).toBe(13 + 10 + 30 + 5 + 8);
    expect(news.strikes).toHaveLength(0);
    news.drawing();
    expect(all()).toBe(0);
  });
});
