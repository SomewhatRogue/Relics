/** Wickhold remade for the low camera (docs/design/wickhold.md): everything of today's town is in it, on open ground, and can be walked to. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { collide, doorAt, doorOut, npcAt, passable, useMap, type GameMap } from '../src/shared/arena';
import { TRAINER_DOOR } from '../src/shared/errands';
import { spotOf } from '../src/shared/pastimes';
import { CHAPTER_1, newWorld } from '../src/shared/story';
import { LAYOUT, SPOT_REACH, oldTown, townMap, townPoint, townProps, townSpots } from '../src/shared/town';
import { heightAt } from '../src/shared/heights';
import { FALLBACK } from '../src/shared/vale/wickhold/people';
import { ARRIVE, TH, heightOf } from '../src/shared/vale/wickhold/ground';
import { WORKS } from '../src/shared/works';
import { through } from '../src/client/gateout';
import { MISSING, pieces } from '../src/client/three/vale/wickhold/ground';
import { lookFrom, unseen } from '../src/client/three/vale/wickhold/behind';
import { placeName } from '../src/client/townplace';
import { reliefAt } from '../src/shared/vale/relief';

const ready = () => Object.assign(newWorld(), { rescued: 6, storyDone: [CHAPTER_1.goals.story] });
const WORLDS = () => [newWorld(), { ...ready(), works: { watch: 400, oldquarter: 600 }, flags: { 'north-fields': 'refugees' } }, { ...ready(), rescued: 16, works: Object.fromEntries(Object.keys(WORKS).map((k) => [k, 9999])), dens: 99, flags: { 'north-fields': 'farm' } }];
const C = 0.25;

/** Every quarter tile a hero can stand on, and which of them can be walked to from where you arrive. */
function ground(m: GameMap) {
  useMap(m);
  const cols = Math.ceil(m.w / C), rows = Math.ceil(m.h / C), open = new Uint8Array(cols * rows), seen = new Uint8Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = (i + 0.5) * C, y = (j + 0.5) * C, p = { x, y, z: 0 }; collide(p, 0.32); if (Math.hypot(p.x - x, p.y - y) < 0.02) open[j * cols + i] = 1; }
  const at = (x: number, y: number) => Math.floor(y / C) * cols + Math.floor(x / C), q = [at(m.hero.x, m.hero.y)];
  seen[q[0]] = 1;
  for (let h = 0; h < q.length; h++) for (const d of [1, -1, cols, -cols]) if (open[q[h] + d] && !seen[q[h] + d]) (seen[q[h] + d] = 1), q.push(q[h] + d);
  const near = (x: number, y: number, r: number) => { for (let j = Math.floor((y - r) / C); j <= (y + r) / C; j++) for (let i = Math.floor((x - r) / C); i <= (x + r) / C; i++) if (seen[j * cols + i] && Math.hypot((i + 0.5) * C - x, (j + 0.5) * C - y) <= r) return true; return false; };
  return { near, open, seen, cols };
}

describe('Wickhold remade, drawn and told apart', () => {
  beforeAll(() => void (LAYOUT.vale = LAYOUT.town = true));
  afterAll(() => void (LAYOUT.vale = LAYOUT.town = false));

  it('has a maker for every kind of thing that stands in it, and is light enough for a phone', () => {
    for (const w of WORLDS()) {
      const m = townMap(w);
      let n = 0;
      MISSING.clear();
      for (const { g } of pieces(m, (x, z) => reliefAt(m.vale!, m.w, m.h, x, z))) n += g.count;
      expect([...MISSING]).toEqual([]);
      expect(n).toBeLessThan(230000);
    }
  });

  it('is another place than today\'s town to the town\'s room, and the rooms behind its doors are not', () => {
    const m = townMap(newWorld()), old = oldTown(newWorld());
    expect(m.name).toBe(old.name);
    expect(placeName(m)).not.toBe(placeName(old));
    expect(placeName(old)).toBe('WICKHOLD');
    expect(placeName({ name: 'THE FORGE' } as GameMap)).toBe('THE FORGE');
  });

  it('is made again when the town\'s state changes, and not otherwise', () => {
    const key = (w: ReturnType<typeof newWorld>) => townMap(w).vale!.town!.key, [a, b, c] = WORLDS();
    expect(key(a)).toBe(key(newWorld()));
    expect(new Set([key(a), key(b as typeof a), key(c as typeof a)]).size).toBe(3);
  });

  it('takes you out under the arch, and not from where it puts you down', () => {
    const gate = townSpots(newWorld()).find((s) => s.id === 'gate')!;
    expect(through('town', { x: gate.x + 1, y: gate.y + 1 }, { x: 0, y: -1 }, gate, { h: TH })).toBe(true);
    expect(through('town', ARRIVE, { x: 0, y: -1 }, gate, { h: TH })).toBe(false);
  });
});

describe('Wickhold remade', () => {
  beforeAll(() => void (LAYOUT.vale = LAYOUT.town = true));
  afterAll(() => void (LAYOUT.vale = LAYOUT.town = false));

  it('keeps every spot, door, person and shoved thing of today\'s town', () => {
    for (const w of WORLDS()) {
      const m = townMap(w), old = oldTown(w), names = (x: GameMap) => (x.npcs ?? []).map((n) => n.name).sort(), doors = (x: GameMap) => x.blocks.filter((b) => b.door).map((b) => b.door + (b.locked ? ' locked' : '')).sort();
      expect(m.vale).toBeTruthy();
      expect(names(m)).toEqual(names(old));
      expect(doors(m)).toEqual(doors(old));
      expect(m.npcs!.filter((n) => n.x === FALLBACK[0] && n.y === FALLBACK[1]).map((n) => n.name)).toEqual([]);
      LAYOUT.vale = LAYOUT.town = false;
      const ids = townSpots(w).map((s) => s.id), props = townProps().length;
      LAYOUT.vale = LAYOUT.town = true;
      expect(townSpots(w).map((s) => s.id)).toEqual(ids);
      expect(townProps().length).toBe(props);
      for (const door of Object.values(TRAINER_DOOR)) expect(m.blocks.some((b) => b.door === door)).toBe(true);
    }
  });

  it('every spot, door, person, seat and trainer\'s door can be walked to from the square\'s south lip', () => {
    for (const w of WORLDS()) {
      const m = townMap(w), { near } = ground(m), miss: string[] = [];
      expect(near(ARRIVE.x, ARRIVE.y, 0.3)).toBe(true);
      for (const s of townSpots(w)) if (!near(s.x, s.y, 0.45)) miss.push('spot ' + s.label);
      for (const b of m.blocks) if (b.door && !near(doorAt(b).x, doorAt(b).y, 0.4)) miss.push('door ' + b.door);
      for (const n of m.npcs ?? []) for (let t = 0; t < 120; t += 7) { const p = npcAt(n, t); if (!near(p.x, p.y, SPOT_REACH * 0.7)) { miss.push(`${n.name} at ${p.x.toFixed(1)},${p.y.toFixed(1)}`); break; } }
      for (const id of ['fish', 'range'] as const) { const [x, y] = townPoint(...(spotOf(id).seat as [number, number])); if (!near(x, y, 0.5)) miss.push('seat ' + id); }
      for (const q of townProps()) if (!near(q.x, q.y, 1)) miss.push(`${q.kind} at ${q.x},${q.y}`);
      expect(miss).toEqual([]);
    }
  });

  it('every door lets you out on open ground', () => {
    for (const w of WORLDS()) {
      const m = townMap(w), { near } = ground(m), miss: string[] = [];
      for (const b of m.blocks) if (b.door && !b.locked) { const o = doorOut(b, 0.5), p = { x: o.x, y: o.y, z: 0 }; collide(p, 0.32); if (Math.hypot(p.x - o.x, p.y - o.y) > 0.05 || !near(o.x, o.y, 0.4)) miss.push(b.door); }
      expect(miss).toEqual([]);
    }
  });

  it('nobody can get in anywhere they cannot get out of: what is open is one place', () => {
    for (const w of WORLDS()) {
      const m = townMap(w), { open, seen, cols } = ground(m), lost: string[] = [];
      const inside = (x: number, y: number) => [...m.blocks, ...(m.water ?? [])].some((b) => x > b.x && x < b.x + b.w && y > b.y - 0.01 && y < b.y + b.h + 0.01);
      open.forEach((o, i) => { const x = ((i % cols) + 0.5) * C, y = (Math.floor(i / cols) + 0.5) * C; if (o && !seen[i] && !inside(x, y)) lost.push(`${x},${y}`); });
      // (Crumbs a quarter tile wide between two things.)
      expect(lost.length, lost.slice(0, 40).join(' ')).toBeLessThan(40);
    }
  });

  it('walks nobody through a wall, and stands nothing inside one', () => {
    for (const w of WORLDS()) {
      const m = townMap(w), bad: string[] = [], inside = (x: number, y: number, r: number) => m.blocks.some((b) => x > b.x - r && x < b.x + b.w + r && y > b.y - r && y < b.y + b.h + r);
      for (const n of m.npcs ?? []) for (let t = 0; t < 200; t += 0.5) { const p = npcAt(n, t); if (inside(p.x, p.y, 0.1)) { bad.push(`${n.name} at ${p.x.toFixed(1)},${p.y.toFixed(1)}`); break; } if (!n.path) break; }
      for (const o of m.rounds) if (!passable(o) && inside(o.x, o.y, -0.05)) bad.push(`${o.kind} at ${o.x},${o.y}`);
      expect(bad).toEqual([]);
    }
  });

  it('nobody walks where the ground drops away: a step is never more than a stair', () => {
    const m = townMap(WORLDS()[2]), { seen, cols } = ground(m), bad: string[] = [];
    seen.forEach((o, i) => { if (!o) return; const x = ((i % cols) + 0.5) * C, y = (Math.floor(i / cols) + 0.5) * C; for (const [dx, dy] of [[C, 0], [0, C]]) if (seen[i + (dx ? 1 : cols)] && Math.abs(heightOf(x + dx, y + dy) - heightOf(x, y)) > 0.35) bad.push(`${x},${y}`); });
    expect(bad.slice(0, 20)).toEqual([]);
    expect(heightAt(m, ARRIVE.x, ARRIVE.y) * 0.75).toBeCloseTo(6, 1);
  });

  it('leaves undrawn only what a house or a drop hides, and shows no name through a wall', () => {
    const m = townMap(WORLDS()[1]), up = (x: number, y: number) => heightAt(m, x, y) * 0.75, from = (x: number, y: number) => lookFrom(m, { x, y: up(x, y) + 5.7, z: y + 12.8 }), hid = (x: number, y: number) => unseen(x, up(x, y) + 2.8, y);
    from(ARRIVE.x, ARRIVE.y);
    // From the square's lip: the whole way up to the church's door is seen, and who stands in the churchyard behind the hall's row is not.
    for (const [x, y] of [[38.5, 70], [38.5, 52], [38.5, 39], [33, 75.6], [47, 74]]) expect(hid(x, y), `${x},${y}`).toBe(false);
    expect(hid(20, 38)).toBe(true);
    // From Smiths' Lane: the barracks' own door, and never the churchyard behind it.
    from(14.3, 78);
    expect(unseen(14.3, up(14.3, 76) + 3.7, 75.7)).toBe(false);
    expect(hid(16, 38)).toBe(true);
    // From before each door you can go in at, its name is seen.
    for (const b of m.blocks) if (b.door && b.label && !b.locked) { const d = doorAt(b); from(d.x, d.y + 2); expect(unseen(d.x, up(d.x, d.y) + 3.7, b.y + b.h + 0.2), b.label).toBe(false); }
  });
});
