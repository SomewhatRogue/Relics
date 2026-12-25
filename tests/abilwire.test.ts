/** The long draw and a Rogue unseen, across the wire to a friend and through a hand-over: what a friend's screen reads of them is what the room holds, and whoever takes the room on has the same. */
import { describe, expect, it } from 'vitest';
import { jobJson, loadRoom, saveRoom } from '../src/client/coop';
import { quiet, stateFor } from '../src/client/interest';
import { Decoder, Encoder } from '../src/client/snap';
import { LONG_DRAW, TICK, UNSEEN, WEAPONS } from '../src/shared/tuning';
import { chargeFull } from '../src/sim/hero';
import { sightK, sighted } from '../src/sim/longdraw';
import { NO_INTENT, type Bolt, type Hero, type Intent } from '../src/sim/types';
import { foe, openField } from './valeyard';

const READY = chargeFull(WEAPONS.longbow) + LONG_DRAW.beat + LONG_DRAW.draw;
/** A Ranger drawing on a camp 45 tiles off, and a Rogue gone to ground in a field of corn beside her. */
function pair() {
  const f = openField([foe('fodder', 50, 35), foe('fodder', 52, 34), foe('archer', 48, 33)], [['me', 50, 80], ['b2', 60, 80]]);
  f.room.map.vale!.fields.push({ x: 56, y: 70, w: 10, h: 16, mat: 'crop' });
  Object.assign(f.hs[0], { weapon: 'longbow', noHound: true }), Object.assign(f.hs[1], { weapon: 'daggers' });
  return f;
}
const press = (t: number): Record<string, Intent> => ({ me: { ...NO_INTENT, attackSeq: t < READY + 1.6 ? 1 : 2, attack: t < READY + 0.08 || t > READY + 1.6, ay: -1 }, b2: { ...NO_INTENT, mx: t > 3 ? 0.6 : 0, attackSeq: t > 6 ? 1 : 0 } });
const says = (h: Hero) => ({ sighted: sighted(h), k: Math.round(sightK(h) * 20), unseen: !!h.unseen, counting: typeof h.coverAt === 'number' ? Math.round(h.coverAt * 10) : null });

describe('on a friend\'s screen', () => {
  it('her draw, the shot that flies, and the Rogue\'s count and state are the room\'s, and end when they end', () => {
    const { room } = pair(), enc = new Encoder(), dec = new Decoder(), seen = new Set<string>();
    for (let i = 1; i < 9 / TICK; i++) {
      const p = press(room.time);
      for (const id in p) room.setIntent(id, p[id]);
      room.step();
      if (i % 3) continue;
      const got = dec.apply(JSON.parse(JSON.stringify(enc.encode(quiet(stateFor(room, 'b2'), room.time) as never)))), hs = got.heroes as unknown as Hero[];
      for (const h of room.heroes) {
        const g = hs.find((x) => x.id === h.id)!, a = says(g), b = says(h);
        expect({ ...a, k: 0 }, `${h.id} at ${room.time.toFixed(2)}`).toEqual({ ...b, k: 0 });
        expect(Math.abs(a.k - b.k)).toBeLessThanOrEqual(1);
        if (a.sighted) seen.add('sighted');
        if (a.k === 20) seen.add('ready');
        if (a.unseen) seen.add('unseen');
        if (a.counting !== null) seen.add('counting');
        if (seen.has('unseen') && !a.unseen) seen.add('seen again');
      }
      for (const b of got.bolts as unknown as Bolt[]) if (b.far && b.travelled > 40) seen.add('far shot');
    }
    expect([...seen].sort()).toEqual(['counting', 'far shot', 'ready', 'seen again', 'sighted', 'unseen']);
  });
});

describe('handed on', () => {
  it.each([UNSEEN.wait - 0.7, READY - 0.6, READY + 0.1, READY + 0.5, 6.4])('%s s in, the friend who takes it has the same draw, the same shot and the same Rogue', (at) => {
    const { room } = pair();
    const go = (r: typeof room) => { const p = press(r.time); for (const id in p) r.setIntent(id, p[id]); r.step(); };
    while (room.time < at) go(room);
    const copy = loadRoom(JSON.parse(jobJson(saveRoom(room))));
    const what = (r: typeof room) => ({ heroes: r.heroes.map((h) => [h.id, h.x, h.y, h.act, h.actT, h.sight ?? null, h.farUntil ?? null, h.unseen ?? null, h.coverAt ?? null]), foes: r.allEnemies.map((e) => [e.id, e.x, e.y, e.act, e.hp, e.dozing ?? null, e.lost ?? null]), bolts: r.bolts.map((b) => [b.x, b.y, b.far ?? null, b.fall ?? null]) });
    expect(what(copy)).toEqual(what(room));
    for (let k = 0; k < 5 / TICK; k++) go(room), go(copy);
    expect(what(copy)).toEqual(what(room));
  });
});
