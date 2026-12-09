/**
 * The land's finds (shared/finds.ts, sim/finds.ts; docs/design/teeth.md item 5) on the North Fields: laid by the day's
 * seed off every path, the same on every screen; the cart saved pays its cache, the camp sleeps on till its stash is
 * opened, the tower shows the next shelter; and what one player does is settled in the room for the whole party.
 */
import { describe, expect, it } from 'vitest';
import { levelAt } from '../src/shared/arena';
import { offLine } from '../src/shared/expedkit';
import { FIND } from '../src/shared/finds';
import { GATE_FINDS } from '../src/shared/gatefields';
import { landJob, territoryPlan } from '../src/shared/territory';
import { stateOf } from '../src/client/snap';
import { newRun, runRoom } from '../src/sim/run';
import { NO_INTENT } from '../src/sim/types';

function fields(day = 3, ids = ['me']) {
  const run = newRun(landJob('gatefields', day));
  run.party = ids.length;
  const room = runRoom(run), hs = ids.map((id) => room.join(id));
  for (const h of hs) room.setIntent(h.id, NO_INTENT), Object.assign(h, { hp: 1e6, maxHp: 1e6 });
  const find = (id: string) => room.map.finds!.find((f) => f.id === id)!;
  const state = (id: string) => room.finds.find((s) => s.id === id)!;
  const at = (h: (typeof hs)[0], x: number, y: number) => Object.assign(h, { x, y, z: levelAt(room.map, x, y), safeT: 99, act: 'idle' });
  const kill = (keep?: number) => { for (const l of [room.allEnemies, room.enemies]) for (const e of l) if (e.pack !== keep) Object.assign(e, { hp: 0, act: 'dead' }); };
  const run_ = (secs: number) => { const ev: { k: string; what?: string; id?: string; to?: string }[] = []; for (let n = 0; n < secs * 30; n++) room.step(), ev.push(...(room.events as never[])); return ev.filter((e) => e.k === 'find'); };
  return { room, hs, find, state, at, kill, step: run_ };
}

describe('finds on the land', () => {
  it('are laid by the day, the same on every screen, a new set each day, never on a path', () => {
    const spots = new Set<string>();
    for (let day = 1; day <= 12; day++) {
      const a = territoryPlan(landJob('gatefields', day)).map, b = territoryPlan(landJob('gatefields', day)).map;
      expect(a.finds).toEqual(b.finds);
      expect(a.finds!.map((f) => f.kind).sort()).toEqual(['camp', 'cart', 'rise']);
      for (const f of a.finds!) {
        const road = GATE_FINDS.find((g) => g.kind === f.kind)!.road[0], d = Math.min(...a.trails!.map((l) => offLine(l, f.x, f.y)));
        expect(d).toBeGreaterThanOrEqual(road);
        // Nothing solid of it within a tile and a half of any path.
        for (const bl of a.blocks.filter((x) => Math.hypot(x.x + x.w / 2 - f.x, x.y + x.h / 2 - f.y) < 4)) expect(Math.min(...a.trails!.map((l) => offLine(l, bl.x + bl.w / 2, bl.y + bl.h / 2)))).toBeGreaterThan(1.5);
        spots.add(`${f.kind}:${f.x.toFixed(1)},${f.y.toFixed(1)}`);
      }
    }
    expect(spots.size).toBeGreaterThan(30);
  });

  it('the cart: walked by, it stays; its looters dead with a hero by it, the carter leaves his cache and a word', () => {
    const t = fields(), f = t.find('cart');
    t.at(t.hs[0], f.x, f.y + 4);
    t.step(1);
    expect(t.state('cart').state).toBe('open');
    const chests = t.room.chests.length;
    t.kill();
    const ev = t.step(0.5);
    expect(t.state('cart').state).toBe('saved');
    expect(t.room.chests.length).toBe(chests + 1);
    expect(ev.some((e) => e.what === 'saved')).toBe(true);
  });

  it('the camp: kept clear of, it sleeps on; its stash opened, they are up', () => {
    const t = fields(), f = t.find('camp');
    t.kill(f.pack);
    t.at(t.hs[0], f.x + 5.5, f.y);
    t.step(3);
    const sleepers = () => t.room.allEnemies.filter((e) => e.pack === f.pack);
    expect(sleepers().length).toBeGreaterThanOrEqual(3);
    expect(sleepers().every((e) => e.alert === false && e.feeding)).toBe(true);
    expect(t.state('camp').state).toBe('open');
    t.room.chests.find((c) => Math.hypot(c.x - f.stash!.x, c.y - f.stash!.y) < 0.3)!.state = 'open';
    const ev = t.step(0.2);
    expect(t.state('camp').state).toBe('robbed');
    expect(ev.some((e) => e.what === 'robbed')).toBe(true);
    expect(sleepers().every((e) => e.alert === true && !e.feeding)).toBe(true);
  });

  it('the tower: stood at its stair a moment, it names the next shelter; one player climbs it for the party', () => {
    const t = fields(5, ['a', 'b']), f = t.find('rise');
    t.kill();
    t.at(t.hs[0], f.top!.x, f.top!.y), t.at(t.hs[1], f.x + 20, f.y);
    t.step(FIND.climb / 2);
    expect(t.state('rise').state).toBe('open');
    const ev = t.step(FIND.climb);
    expect(t.state('rise').state).toBe('seen');
    const seen = ev.find((e) => e.what === 'seen')!;
    expect(t.room.map.stations!.map((s) => s.name)).toContain(seen.to);
    // (The record goes out to friends with the rest of the room: client/snap.ts.)
    expect(stateOf(t.room).finds.find((s) => s.id === 'rise')).toMatchObject({ state: 'seen' });
  });
});
