/** THE LONG DRAW as a phone aims it: nobody touching the arrow, the foe marked is found through the low camera down the arrow, led, and struck. */
import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { Aiming } from '../src/client/aiming';
import { FineAim } from '../src/client/longaim';
import { wantLift } from '../src/client/lowview';
import { LOCK, MARK } from '../src/client/targetlock';
import { LowCam } from '../src/client/three/lowcam3d';
import { TICK } from '../src/shared/tuning';
import { sighted, sightPast } from '../src/sim/longdraw';
import { NO_INTENT } from '../src/sim/types';
import { foe, openField } from './valeyard';

const W = 390, H = 844;
/** One long shot at a goblin `d` tiles up the picture and `x` across, wandering about its patch; `turn`: once the view is in, the thumb goes this many pixels a tick across till the ring is on the first of them, and rests there, as anyone's would. */
function shoot(d: number, x: number, seed: number, turn = 0, more: [number, number][] = []) {
  LOCK.id = MARK.id = null;
  const { room, h } = openField([foe('fodder', 50 + x, 100 - d, 1), ...more.map(([a, b], i) => foe('fodder', 50 + a, 100 - b, i + 2))], [['me', 50, 100]], { seed });
  Object.assign(h, { weapon: 'longbow', noHound: true });
  const cam = new LowCam(), v = new THREE.Vector3(), aiming = new Aiming((a, b, up) => { if (b > cam.cam.position.z - 1.5) return [W / 2, H * 3]; v.set(a, up * 0.95, b).project(cam.cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; }, () => [W, H]);
  const fine = new FineAim(), all = room.allEnemies, marked = new Set<number>();
  // (Its first steps, so no two seeds find it in the same place.)
  for (let i = 0; i < 20 + seed * 13; i++) room.step();
  let held = true, thumb = 200;
  for (let i = 0; i < 9 / TICK; i++) {
    const on = sighted(h), now = room.time;
    if (on && MARK.id !== 1) thumb += turn;
    if (on && sightPast(h) >= 0.05) held = false;
    cam.long.aim(on, h.fx, h.fy), cam.update(h.x, 0, h.y, wantLift(0, h, room.enemies), W, H, TICK, 0);
    const it = { ...NO_INTENT, attackSeq: 1, attack: held }, long = fine.turn(on, h, turn ? [thumb, 700] : null, false, now);
    const aim = aiming.step(room, h, it, long ? { hand: long.way && [long.way[0] * 50, long.way[1] * 50], pointer: null, drag: !!long.way, fine: true } : { hand: null, pointer: null, drag: false }, now);
    if (long && aim) fine.rest(aim, now);
    if (on && MARK.id !== null) marked.add(MARK.id);
    room.setIntent('me', { ...it, ax: aim?.[0] ?? 0, ay: aim?.[1] ?? 0 }), room.step();
    const hurt = all.find((e) => e.hitAt > 0);
    if (hurt) return { hit: hurt.id, marked, last: MARK.id };
  }
  return { hit: 0, marked, last: MARK.id };
}

describe('the long shot on a phone', () => {
  afterEach(() => void (LOCK.id = MARK.id = null));
  it.each([[34, 3], [45, -4]])('at %i tiles, nobody touching the arrow, it strikes the one marked most of the time, wandering as they do', (d, x) => {
    const n = 20, got = Array.from({ length: n }, (_, i) => shoot(d, x, i + 1)), hits = got.filter((g) => g.hit === 1).length;
    console.log(`${d} tiles: ${hits} of ${n}`);
    expect(got.every((g) => g.marked.has(1))).toBe(true);
    expect(hits).toBeGreaterThanOrEqual(n * 0.7);
  });
  it('a nudge of the thumb takes it from one to the next beside it, and it strikes that one', () => {
    // (It is the one on the right that is marked first; about ten degrees between them.)
    const got = Array.from({ length: 12 }, (_, s) => shoot(36, -2.5, s + 1, -3, [[2.5, 36]]));
    expect(got.every((g) => [...g.marked][0] === 2 && g.marked.has(1))).toBe(true);
    expect(got.filter((g) => g.hit === 1).length).toBeGreaterThanOrEqual(8);
  });
});

describe('turning the arrow with a thumb near the edge of the glass', () => {
  /** How far the arrow swings (degrees, right is more) as a thumb that came down at `x` goes to each place in turn. */
  const swing = (x: number, ...to: number[]) => {
    const f = new FineAim(), h = { fx: 0, fy: -1 }, out: number[] = [];
    f.turn(true, h, [x, 700], true, 0, W);
    let at = x, t = 0, w: [number, number] = [0, -1];
    for (const q of to) {
      while (at !== q) (at += Math.sign(q - at)), (w = f.turn(true, h, [at, 700], true, (t += 0.016), W)!.way!);
      out.push((Math.atan2(w[0], -w[1]) * 180) / Math.PI);
    }
    return out;
  };
  it('turns as far toward the near edge as the glass allows, finely the other way, and comes back as it went', () => {
    const [right, back] = swing(320, 380, 320);
    expect(right).toBeGreaterThan(18);
    expect(Math.abs(back)).toBeLessThan(0.5);
    expect(-swing(320, 260)[0]).toBeLessThan(10);
  });
});
