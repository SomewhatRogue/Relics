/**
 * What the ground and the air say of a hero, with no words, in the effects' own facets (docs/design/valley-effects.md):
 * THE LONG DRAW's line (sim/longdraw.ts), a row of dashes along the arrow that runs out as far as the shot will go and turns
 * white on its beat, with a glint on the arrow's head; and a Rogue's count in cover (sim/unseen.ts), a ring of leaves closing
 * on them, with a beat when it takes and another when it breaks. All read off the hero, so a friend's is seen the same.
 */
import { LONG_DRAW, WEAPONS } from '../../../shared/tuning';
import { reachOf } from '../../../shared/vale/reach';
import { sightK, sighted, sightPast } from '../../../sim/longdraw';
import { releaseWindow } from '../../../sim/knacks';
import type { ArenaRoom } from '../../../sim/room';
import type { Hero } from '../../../sim/types';
import { hideK } from '../../hidden';
import type { Lerp } from '../actors3d';
import { roll, type Kit } from './kit';
import type { Tones } from './ramps';

const LINE: Tones = [0x4a4636, 0xc9b98a], GOLD: Tones = [0x6a4a18, 0xe8b84a, 0xfff0b8], WHITE: Tones = [0xb8a878, 0xffffff];
const LEAF: Tones = [0x0d120b, 0x26331b, 0x4c5a2c], HUSK: Tones = [0x241d10, 0xa8925a, 0xf2e6b8], PUFF: Tones = [0x12110f, 0x2a2824];
/** `from`: the line starts this far ahead (tiles), `gap` apart, `up` off the ground. `head`: where the arrow's head is, ahead of her and up. `ring`: leaves in the ring, how high, from how wide to how close. `beat`: how long a moment lasts (s). */
const SIGN = { from: 3.2, gap: 1.9, up: 0.5, head: [1.16, 1.62], ring: 12, high: 1.62, wide: 1.5, close: 0.72, beat: 0.42 };
interface Was { unseen: boolean; at: number; took: boolean; frame: number }

export class HeroSigns {
  private was = new Map<string, Was>();
  private frame = 0;

  draw(k: Kit, room: ArenaRoom, now: number, step: number, floor: (x: number, z: number) => number, lerp: Lerp): void {
    this.frame++;
    for (const h of room.heroes) {
      if (sighted(h)) this.line(k, room, h, step, floor, lerp);
      if (WEAPONS[h.weapon]?.cls === 'ROGUE') this.hide(k, h, room.time, now, step, floor, lerp);
    }
    for (const [id, w] of this.was) if (w.frame !== this.frame) this.was.delete(id);
  }

  private line(k: Kit, room: ArenaRoom, h: Hero, step: number, floor: (x: number, z: number) => number, lerp: Lerp): void {
    const [x, z] = lerp('h:' + h.id, h.x, h.y), own = WEAPONS[h.weapon].heavy.range * reachOf(room.map, h.weapon).reach, q = sightK(h), past = sightPast(h), end = own * (1 + (LONG_DRAW.reach - 1) * q);
    const beat = past >= 0 && past <= releaseWindow(h), ready = past >= 0;
    for (let d = SIGN.from, i = 0; d < end; d += SIGN.gap, i++) {
      const a = x + h.fx * d, b = z + h.fy * d, c = x + h.fx * (d + 0.7), e = z + h.fy * (d + 0.7), y = floor(a, b) + SIGN.up, y2 = floor(c, e) + SIGN.up;
      // (Once it is ready a light runs out along it, over and over.)
      const lit = beat || (ready && i % 9 === step % 9);
      k.stroke(a, y, b, c, y2, e, 0.045, lit ? WHITE : ready || d > own ? GOLD : LINE, 0.6, 0.6);
    }
    // Where it stops: a barb either side, open while it is still going out.
    const ex = x + h.fx * end, ez = z + h.fy * end, ey = floor(ex, ez) + SIGN.up, s = ready ? 1.1 : 0.7;
    for (const n of [-1, 1]) k.stroke(ex, ey, ez, ex - (h.fx + h.fy * n) * s, ey, ez - (h.fy - h.fx * n) * s, 0.07, beat ? WHITE : GOLD, 0.8, 0.5);
    // The glint on the arrow's own head: a spark as it comes, a star on the beat.
    const hx = x + h.fx * SIGN.head[0], hz = z + h.fy * SIGN.head[0], hy = floor(x, z) + SIGN.head[1];
    if (beat) k.star(hx, hy, hz, 0.34 - past * 0.5, 4, 0.16, 3, WHITE);
    else if (q > 0.35) k.star(hx, hy, hz, ready ? 0.1 + 0.05 * (step % 3) : 0.03 + 0.09 * q, 4, 0.2, 3 + (step % 2), GOLD);
  }

  private hide(k: Kit, h: Hero, t: number, now: number, step: number, floor: (x: number, z: number) => number, lerp: Lerp): void {
    const w = this.was.get(h.id) ?? { unseen: !!h.unseen, at: -9, took: false, frame: 0 }, [x, z] = lerp('h:' + h.id, h.x, h.y), g = floor(x, z), c = hideK(h, t);
    if (w.unseen !== !!h.unseen) Object.assign(w, { unseen: !!h.unseen, took: !!h.unseen, at: now });
    (w.frame = this.frame), this.was.set(h.id, w);
    if (c > 0) {
      // (Held at the last leaf while someone is looking: it shakes.)
      const n = SIGN.ring, full = Math.floor(c * n), stuck = c >= 1, r = SIGN.wide + (SIGN.close - SIGN.wide) * c;
      for (let i = 0; i < n; i++) {
        const lit = i < (stuck ? n - 1 : full), a = -Math.PI / 2 + (i / n) * Math.PI * 2, R = r + (lit ? 0 : 0.16) + (stuck ? 0.05 * (roll(step, i) - 0.5) : 0), s = 0.17;
        const ax = x + Math.cos(a) * R, az = z + Math.sin(a) * R * 0.8, dx = -Math.sin(a), dz = Math.cos(a), y = g + SIGN.high + 0.05 * Math.sin(i * 2.1);
        k.stroke(ax - dx * s, y - 0.03, az - dz * s, ax + dx * s, y + 0.05, az + dz * s, lit ? 0.062 : 0.034, lit ? HUSK : LEAF, lit ? 0.7 : 0.4, 0.2);
      }
    }
    const age = (now - w.at) / SIGN.beat;
    if (age < 0 || age >= 1) return;
    const st = Math.floor(age * 5), out = 1 - (1 - age) ** 2;
    if (w.took) {
      // Taken: the leaves fold in over them and a breath of dark goes up.
      for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.3, R = 1.15 * (1 - out) + 0.12; k.stroke(x + Math.cos(a) * R, g + 1.5 + 0.7 * (1 - out), z + Math.sin(a) * R * 0.8, x + Math.cos(a + 0.5) * R * 0.35, g + 0.9 + 0.5 * out, z + Math.sin(a + 0.5) * R * 0.3, 0.07 * (1 - age), LEAF, 0.7, 0.1); }
      for (let i = 0; i < 4; i++) k.star(x + (roll(7, i) - 0.5) * 0.9, g + 0.7 + i * 0.35 + age * 0.7, z + 0.25, [0.3, 0.34, 0.26, 0.17, 0.08][st], 5, 0.7, i + st, PUFF);
    } else {
      // Broken: everything flung off them, and a hard white edge a moment.
      for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283, R = 0.4 + 1.5 * out; k.stroke(x + Math.cos(a) * R, g + 1.3 + 0.5 * roll(3, i) - age * 0.5, z + Math.sin(a) * R * 0.8, x + Math.cos(a) * (R + 0.35), g + 1.35 + 0.5 * roll(3, i) - age * 0.4, z + Math.sin(a) * (R + 0.35) * 0.8, 0.07 * (1 - age), st < 2 ? WHITE : HUSK, 0.7, 0.15); }
      if (st < 2) k.star(x, g + 1.3, z + 0.3, 0.62 - st * 0.2, 7, 0.45, 5, WHITE);
    }
  }
}
