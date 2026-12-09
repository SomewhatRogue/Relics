/**
 * A simulated boss fight for the boss tests (tests/doorkeepers.test.ts, tests/hempen.test.ts, through tests/bossbot.ts).
 * Heroes who can't go down (every point they lose is counted) fight a boss's arena by Intent, as a plain player would,
 * walking on their own feet (never ghosted). The brain is sim/bot/brain.ts, in its plain form (no skills): the numbers
 * the tests hold a boss to were measured with it. The self-play tools use the same brain with the kit's skills on
 * (client/selfplay.ts, docs/selfplay.md).
 */
import { barnHunt } from '../../shared/bossjobs';
import { hangmansWood } from '../../shared/expedjob';
import { SPINE } from '../../shared/hangwood';
import { TICK, type WeaponId } from '../../shared/tuning';
import { isDead } from '../damage';
import { expedRoom } from '../expedroom';
import { newRun, runRoom } from '../run';
import type { ArenaRoom } from '../room';
import type { Enemy } from '../types';
import { newSeq, think, type Seq } from './brain';

export { onFloor } from './brain';

export interface BossClear { secs: number; won: boolean; taken: number; staggers: number; blocks: number; dodges: number }

const fighter = (e: Enemy) => (e.kind === 'scrapper' || e.kind === 'butcher') && !isDead(e) && !e.escaped;

/** Fight `room` with these heroes (ids p0..) until every goblin's down or `most` seconds. */
export function fightBoss(room: ArenaRoom, kits: WeaponId[], most = 240, at = { x: room.map.hero.x, y: room.map.hero.y - 4 }): BossClear {
  room.dread = null;
  const hs = kits.map((k, i) => {
    const h = room.join('p' + i);
    Object.assign(h, { weapon: k, safeT: 0, x: at.x + (i - (kits.length - 1) / 2) * 1.2, y: at.y });
    return h;
  });
  const seq = new Map<string, Seq>();
  let taken = 0, staggers = 0, blocks = 0, dodges = 0, t = 0;
  for (; t < most / TICK; t++) {
    const foes = room.enemies.filter(fighter);
    if (!foes.length) break;
    for (const h of hs) {
      taken += h.maxHp - h.hp;
      h.hp = h.maxHp;
      if (h.act === 'down') Object.assign(h, { act: 'idle', actT: 0 });
      room.setIntent(h.id, think(room, h, foes, seq.get(h.id) ?? (seq.set(h.id, newSeq()), seq.get(h.id)!)));
    }
    room.step();
    for (const ev of room.events) {
      if (ev.k === 'staggered') staggers++;
      if (ev.k === 'block' && !ev.more) blocks++;
      if (ev.k === 'dodge') dodges++;
    }
  }
  return { secs: +(t * TICK).toFixed(1), won: !room.enemies.some(fighter), taken, staggers, blocks, dodges };
}

/** Hempen's ground in Hangman's Wood on day `day` with these kits: Hempen and its two snarers, the rest of the wood gone. */
export function hempenClear(day: number, kits: WeaponId[], most = 240): BossClear {
  const room = expedRoom(hangmansWood(day), kits.length), hm = room.enemies.find((e) => e.boss)!;
  room.enemies = room.enemies.filter((e) => e.pack === hm.pack);
  return fightBoss(room, kits, most, { x: SPINE.hempen.x - 1, y: SPINE.hempen.y + 4.5 });
}

/** The Doorkeepers' barn alone, on day `day`, with these kits. */
export function doorkeepersClear(day: number, kits: WeaponId[], most = 240): BossClear {
  const job = barnHunt(day, true), room = runRoom({ ...newRun(job), party: kits.length });
  return fightBoss(room, kits, most);
}
