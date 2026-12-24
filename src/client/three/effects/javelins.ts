/** The relic javelin (the room's `javelins`): thrown, through whoever is in its way, and into a wall, the ground or a body it cannot carry. */
import { JAVELIN, TICK } from '../../../shared/tuning';
import type { Javelin } from '../../../sim/types';
import type { Frame } from './frame';
import { clamp } from './kit';
import { type Path, landed } from './news';
import { type What, fly, shadow, stuck } from './shafts';

interface One extends Path { id: number; seen: number; was: number; is: number; mark: number; stuck: number; hits: number; what: What }
/** How high it flies: a man's chest, so whoever it takes hangs off it. */
const UP = 1.05;

export class Javelins {
  private all: One[] = Array.from({ length: 8 }, () => ({ x: 0, y: 0, z: 0, g: 0, dx: 0, dz: 1, ox: 0, oy: 0, oz: 0, flew: 0, speed: JAVELIN.speed, range: 0, seed: 1, id: -1, seen: -9, was: 0, is: 0, mark: 0, stuck: -1, hits: 0, what: { kind: 'javelin', ours: true, el: '', seed: 1 } }));

  draw(e: Frame, j: Javelin): void {
    const { k } = e;
    let p = this.all.find((q) => q.id === j.id && e.now - q.seen < 1);
    if (!p) {
      p = this.all.reduce((a, b) => (b.seen < a.seen ? b : a));
      (p.id = j.id), (p.seed = (j.id % 200) + 1), (p.was = p.is = j.travelled), (p.mark = e.now), (p.stuck = -1), (p.hits = j.hit.length);
      (p.what.el = j.el), (p.what.seed = p.seed), (p.ox = -j.dy * 0.44), (p.oz = j.dx * 0.44), (p.oy = 0.85);
    }
    p.seen = e.now;
    if (j.travelled !== p.is) (p.was = p.is), (p.is = j.travelled), (p.mark = e.now);
    const still = j.state !== 'fly', at = still ? p.is : p.was + (p.is - p.was) * clamp((e.now - p.mark) / TICK);
    (p.dx = j.dx), (p.dz = j.dy), (p.flew = at), (p.x = j.x - j.dx * (p.is - at)), (p.z = j.y - j.dy * (p.is - at)), (p.g = e.floor(p.x, p.z)), (p.y = p.g + UP);
    if (still) {
      const wet = j.state === 'floor' && e.wet(j.x, j.y);
      if (p.stuck < 0) (p.stuck = e.now), wet ? landed('splash', j.x, j.y, 1.2) : j.state === 'wall' && (e.bits.burst(e, 'chip', 6, j.x, p.y, j.y, 1.6, 2.4, 0.075, 0.8, -j.dx * 1.6, -j.dy * 1.6), (landed('nick', j.x - j.dx * 0.2, j.y - j.dy * 0.2, 1.4).y = p.y));
      return stuck(k, p, p.what, e.now - p.stuck, e.step, j.state === 'floor');
    }
    fly(k, p, p.what, e.step), shadow(k, p, p.what);
    if (j.hit.length > p.hits) (p.hits = j.hit.length), (landed('nick', j.x - j.dx * 0.5, j.y - j.dy * 0.5, 1).y = p.y);
  }
}
