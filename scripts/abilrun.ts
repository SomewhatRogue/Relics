/** A camp of the valley played with and without the long draw, and with and without going unseen (scripts/abil.ts is the command). */
import { TICK, WEAPONS, type HeroClass, type WeaponId } from '../src/shared/tuning';
import { Game } from '../src/client/game';
import { SelfPlay } from '../src/client/selfplay';
import { isDead } from '../src/sim/damage';
import type { ArenaRoom } from '../src/sim/room';
import { gearKind } from '../src/sim/bot/gearbot';
import { playerKind } from '../src/sim/bot/react';
import { ABIL_SENSE } from '../src/sim/bot/abilsee';

const store = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage ??= { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
/** The pack nearest `of`, set down at `at` (left out: where it is); the hero from `from`. */
const MEET = {
  'a camp 45 tiles up the drove': { of: [112, 630.4], at: [258, 681], from: [256, 726], cls: 'RANGER', kit: 'longbow', key: 'long' },
  'the reapers past the rye': { of: [127.6, 658], at: null, from: [139, 692], cls: 'ROGUE', kit: 'daggers', key: 'hide' },
} as const;
const flag = (k: string, d: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d, say = process.argv.includes('--say');
const seeds = Number(flag('seeds', '12')), level = Number(flag('level', '3')), SECS = 60;

function meet(q: (typeof MEET)[keyof typeof MEET], seed: number) {
  store.clear();
  const g = new Game();
  g.create(q.cls as HeroClass, 'BOT');
  if (g.mode === 'wood') g.skipWood();
  const play = new SelfPlay(g, { scenario: 'land:valley', kit: q.kit as WeaponId, party: 1, level, gear: gearKind('', level), player: playerKind(flag('player', 'average')), seed, most: SECS, undying: true } as never);
  let pack = -1, whole = 0;
  (play as unknown as { sc: { prep: (r: ArenaRoom) => { x: number; y: number } } }).sc.prep = (room) => {
    const d = (e: { x: number; y: number }) => Math.hypot(e.x - q.of[0], e.y - q.of[1]), mid = room.allEnemies.reduce((a, b) => (d(b) < d(a) ? b : a));
    pack = mid.pack!;
    room.enemies = room.enemies.filter((e) => e.pack === pack);
    const cx = room.enemies.reduce((n, e) => n + e.x, 0) / room.enemies.length, cy = room.enemies.reduce((n, e) => n + e.y, 0) / room.enemies.length;
    if (q.at) for (const e of room.enemies) (e.x += q.at[0] - cx), (e.y += q.at[1] - cy), (e.home = { x: e.x, y: e.y }), (e.task = undefined);
    whole = room.enemies.reduce((n, e) => n + e.maxHp, 0);
    return { x: q.from[0] + Math.sin(seed * 2.4) * 1.5, y: q.from[1] + Math.cos(seed * 1.7) * 2 };
  };
  const r = { taken: 0, downs: 0, first: 0, secs: 0, down: 0, far: 0, gone: 0, dealt: 0 };
  for (let n = 0; n < SECS / TICK; n++) {
    const it = play.intent(), ev = g.step(TICK, it), room = g.room;
    play.heard(ev, TICK);
    if (pack < 0) continue;
    r.secs += TICK;
    const left = room.allEnemies.reduce((s, e) => s + Math.max(0, isDead(e) ? 0 : e.hp), 0);
    if (!r.first && left < whole) r.first = r.secs;
    for (const x of ev) {
      if (x.k === 'hit' && x.on === 'hero') r.taken += x.n;
      if (x.k === 'down') r.downs++;
      if (x.k === 'longready') r.far++;
      if (x.k === 'unseen') r.gone++;
      if (say && ['sight', 'longready', 'unseen', 'seenagain', 'perfect', 'spotted', 'death', 'hit'].includes(x.k)) console.log(room.time.toFixed(2), JSON.stringify(x).slice(0, 120), 'hero', g.hero.x.toFixed(1), g.hero.y.toFixed(1), g.hero.act);
    }
    if (say) for (const b of room.bolts) if (b.state === 'stuck' && b.life > 1.4) console.log(room.time.toFixed(2), 'stuck', b.x.toFixed(1), b.y.toFixed(1), 'flew', b.travelled.toFixed(1), 'wall', b.life > 2, 'foes', room.allEnemies.filter((e) => !isDead(e)).map((e) => e.x.toFixed(1) + ',' + e.y.toFixed(1)).join(' '));
    r.dealt = whole - left;
    if (room.allEnemies.every(isDead)) { r.down = 1; break; }
  }
  return r;
}

export function main(): void {
  for (const [name, q] of Object.entries(MEET)) {
    if (!name.includes(flag('only', ''))) continue;
    for (const on of [false, true]) {
      ABIL_SENSE[q.key] = on;
      const all = Array.from({ length: seeds }, (_, i) => meet(q, i + 1)), m = (f: (r: (typeof all)[number]) => number, d = 1) => (all.reduce((s, r) => s + f(r), 0) / seeds).toFixed(d);
      console.log(`${name} (${WEAPONS[q.kit].name}, level ${level}), ${on ? 'WITH' : 'without'}: cleared ${all.filter((r) => r.down).length}/${seeds} in ${m((r) => r.secs)} s (first blood at ${m((r) => r.first)}), damage a second ${m((r) => r.dealt / r.secs)} from the start and ${m((r) => r.dealt / Math.max(1, r.secs - r.first))} from first blood, took ${m((r) => r.taken, 0)}, downs ${m((r) => r.downs, 2)}, long shots ready ${m((r) => r.far)}, unseen ${m((r) => r.gone)}`);
    }
  }
}
