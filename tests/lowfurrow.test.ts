import { describe, expect, it } from 'vitest';
import { PERSON } from '../src/shared/vale/scale';
import { inField, offRoad, solids } from '../src/shared/vale/things';
import { landJob } from '../src/shared/territory';
import { valleyPlan } from '../src/shared/vale/valley';
import { BARN, LOWFURROW, YARD } from '../src/shared/vale/places/lowfurrow';
import { EDGE, FIELDS, ROADS, ROPED, SUNK } from '../src/shared/vale/places/lowfurrowground';

const own = LOWFURROW.own[0], mine = (p: { x: number; y: number }) => p.x > own.x && p.x < own.x + own.w && p.y > own.y && p.y < own.y + own.h;

describe('Lowfurrow', () => {
  const plan = valleyPlan(landJob('valley', 5)), rounds = plan.map.rounds.filter(mine), foes = plan.foes.filter(mine);
  const clear = (x: number, y: number) => Math.min(...rounds.map((r) => Math.hypot(r.x - x, r.y - y) - r.r));
  it('is laid the same every time', () => {
    const again = valleyPlan(landJob('valley', 5));
    expect(again.map.rounds).toEqual(plan.map.rounds);
    expect(again.foes).toEqual(plan.foes);
    expect(solids(LOWFURROW.things, LOWFURROW.solid)).toEqual(solids(LOWFURROW.things, LOWFURROW.solid));
  });
  it('has its packs, all on open ground', () => {
    expect(foes.length).toBe(LOWFURROW.packs!.reduce((n, p) => n + p.who.length, 0));
    for (const f of foes) expect(clear(f.x, f.y), `${f.kind} at ${f.x.toFixed(1)},${f.y.toFixed(1)}`).toBeGreaterThan(0.6);
  });
  it('hides one lot in standing rye', () => {
    const hid = LOWFURROW.packs!.filter((p) => FIELDS.some((f) => f.mat === 'crop' && inField(f, p.x, p.y) > 0.5));
    expect(hid.length).toBeGreaterThan(0);
  });
  it('keeps the yard open for the fight at the doors', () => {
    for (let y = YARD.y; y <= YARD.y + YARD.h; y += 0.5) for (let x = YARD.x; x <= YARD.x + YARD.w; x += 0.5) expect(clear(x, y), `${x},${y}`).toBeGreaterThan(0.5);
  });
  it('leaves the lane, the sunk lane and the roped way clear to walk', () => {
    for (const r of rounds) for (const p of [ROADS[0].pts, SUNK, ROPED]) expect(offRoad(p, r.x, r.y) - r.r, `${r.x.toFixed(1)},${r.y.toFixed(1)}`).toBeGreaterThan(0.6);
  });
  it('shuts the barn, front and back', () => {
    for (let x = BARN.x - BARN.w / 2 + 1; x < BARN.x + BARN.w / 2; x += 0.5) expect(clear(x, BARN.z - 1), `${x}`).toBeLessThan(0.4);
    for (let x = BARN.x - BARN.porch.gap / 2; x <= BARN.x + BARN.porch.gap / 2; x += 0.25) expect(clear(x, BARN.z + BARN.porch.d - 0.9), `${x}`).toBeLessThan(0.4);
  });
  it('is sized to a person: a loaded cart goes in under the porch, the ridge is six of you', () => {
    expect(BARN.porch.high).toBeGreaterThan(PERSON * 2.5);
    expect(BARN.ridge).toBeGreaterThanOrEqual(14);
    expect(BARN.ridge).toBeLessThanOrEqual(17);
  });
  it('has the corn standing north of where they were cutting, and cut south of it', () => {
    const at = (y: number) => FIELDS.find((f) => f.mat !== 'mud' && inField(f, 105, y) > 0.2)?.mat;
    expect(at(EDGE - 4)).toBe('crop');
    expect(at(EDGE + 6)).toBe('stubble');
  });
});
