import { describe, expect, it } from 'vitest';
import { packRoom, unpackRoom } from '../src/client/bigsave';
import { jobJson, loadRoom, saveRoom } from '../src/client/coop';
import { landJob } from '../src/shared/territory';
import { landRoom } from '../src/sim/landroom';

describe('handing the valley on', () => {
  const job = landJob('valley', 3), room = landRoom({ job, index: 0, party: 2, level: 1 } as never);
  room.join('a'), room.join('b');
  for (let i = 0; i < 90; i++) room.step();
  room.map.rounds[5].low = true, room.map.rounds.push({ kind: 'rock', x: 9, y: 9, r: 1 });
  room.enemies[2].hp = 3;
  const s = jobJson(packRoom(saveRoom(room), job)), whole = jobJson(saveRoom(room));
  it('sends what changed, not the trees', () => {
    expect(whole.length).toBeGreaterThan(400000);
    expect(s.length).toBeLessThan(45000);
  });
  it('comes back the same room', () => {
    const back = loadRoom(unpackRoom(JSON.parse(s), job));
    expect(back.map).toEqual(room.map);
    expect(back.enemies.length).toBe(room.enemies.length);
    expect(back.enemies[2].hp).toBe(3);
    expect(back.enemies.map((e) => [e.id, e.act, e.pack, e.alert])).toEqual(room.enemies.map((e) => [e.id, e.act, e.pack, e.alert]));
    for (let i = 0; i < 30; i++) back.step();
  });
});
