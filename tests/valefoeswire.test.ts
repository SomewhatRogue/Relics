/**
 * The valley's runner, horn blower and shield line across the wire and a hand-over (tests/valeyard.ts's open ground): what a friend's
 * screen is told is what the room holds, a thing that ends is told as ended, and the friend who takes the room on has the same fight.
 */
import { describe, expect, it } from 'vitest';
import { jobJson, loadRoom, saveRoom } from '../src/client/coop';
import { loud, quiet, stateFor } from '../src/client/interest';
import { Decoder, Encoder } from '../src/client/snap';
import { TICK } from '../src/shared/tuning';
import { shapeOf } from './valewire';
import { warnsOf } from '../src/sim/openground';
import { NO_INTENT, type Enemy } from '../src/sim/types';
import { foe, openField } from './valeyard';

const press = (i: number) => ({ ...NO_INTENT, mx: Math.sin(i / 25), my: Math.cos(i / 40) * 0.4, ax: 0, ay: -1, block: i % 120 > 90, attackSeq: Math.floor(i / 35), attack: i % 35 < 20 });
/** Two heroes on open ground, a line to one side, a runner and a blower to the other, a camp asleep far off. */
function fight() {
  const f = openField([foe('rank', 40, 40), foe('rank', 40, 40), foe('rank', 40, 40), foe('rankbow', 40, 38), foe('rankbow', 40, 38), foe('runner', 62, 34, 2), foe('fodder', 64, 37, 2), foe('blower', 60, 38, 3), foe('fodder', 58, 5, 4), foe('fodder', 60, 5, 4)], [['me', 48, 60], ['b2', 56, 61]]);
  for (const h of f.hs) Object.assign(h, { hp: 9999, maxHp: 9999 });
  return f;
}

describe('on a friend\'s screen', () => {
  it('the run, the line, the horn and the camp coming are as the room has them, tick by tick, and end when they end', () => {
    const { room } = fight(), enc = new Encoder(), dec = new Decoder(), seen = new Set<string>();
    let bytes = 0, n = 0, off = 0;
    for (let i = 1; i < 30 / TICK; i++) {
      for (const id of ['me', 'b2']) room.setIntent(id, press(i));
      room.step();
      if (i % 3) continue;
      const s = JSON.stringify(enc.encode(quiet(stateFor(room, 'b2'), room.time) as never)), got = dec.apply(JSON.parse(s)).enemies as unknown as Enemy[];
      (bytes += s.length), n++;
      loud(got as never, room.time);
      for (const g of got) {
        const e = room.enemies.find((x) => x.id === g.id)!;
        expect(shapeOf(g), `${e.role} at ${room.time.toFixed(2)}`).toEqual(shapeOf(e));
        // (Its clocks are sent to the hundredth: a mark may go on or off a tick either side.)
        if (warnsOf(g, room.time) !== warnsOf(e, room.time)) off++;
        if (warnsOf(g, room.time)) seen.add(warnsOf(g, room.time)!);
        if (g.line) seen.add('line' + g.line.n);
        if (g.called) seen.add('called');
        if (g.called === null) seen.add('arrived');
      }
    }
    expect(off).toBeLessThan(4);
    for (const k of ['run', 'horn', 'line3', 'called', 'arrived']) expect(seen).toContain(k);
    console.log(`the wire: ${(bytes / n / 1024 * 20).toFixed(1)} KB a second to one friend`);
  });
});

describe('handed on', () => {
  it.each([2.6, 4.2, 9, 14])('%s s in, the friend who takes it has the same fight', (at) => {
    const { room } = fight();
    let i = 0;
    const go = (r: typeof room) => (['me', 'b2'].forEach((id) => r.setIntent(id, press(i))), r.step());
    for (; i < at / TICK; i++) go(room);
    const copy = loadRoom(JSON.parse(jobJson(saveRoom(room))));
    copy.setIntent('me', press(i));
    const what = (r: typeof room) => r.allEnemies.map((e) => [e.id, e.x, e.y, e.act, e.hp, e.called ?? null, e.line ?? null, e.horn ?? null, e.call ?? null, e.ranAt ?? null]);
    expect(what(copy)).toEqual(what(room));
    for (let k = 0; k < 8 / TICK; k++, i++) go(room), go(copy);
    expect(what(copy)).toEqual(what(room));
  });
});
