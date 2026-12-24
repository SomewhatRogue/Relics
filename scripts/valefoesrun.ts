/** One pack of the valley fought by a bot, and what was counted (scripts/valefoes.ts is the command). */
import { TICK, WEAPONS, type HeroClass, type WeaponId } from '../src/shared/tuning';
import { Game } from '../src/client/game';
import { SelfPlay } from '../src/client/selfplay';
import { isDead } from '../src/sim/damage';
import type { ArenaRoom } from '../src/sim/room';
import { gearKind } from '../src/sim/bot/gearbot';
import { playerKind } from '../src/sim/bot/react';
import { OPEN_SENSE } from '../src/sim/bot/valesee';
import type { EnemyAttack, Hero } from '../src/sim/types';

const store = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage ??= { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };

/** Where each is met on the real map: its pack's middle, where the hero starts, and whether other packs stay (a horn wants a camp to call). */
const MEET = {
  runner: { at: [270, 612], from: [259, 645], others: false }, runners: { at: [264, 390], from: [282, 432], others: false },
  horn: { at: [340, 620], from: [306, 627], others: true }, line: { at: [280, 542], from: [283, 574], others: false },
} as const;
type Kind = keyof typeof MEET;
const far = (a: { x: number; y: number }, x: number, y: number) => Math.hypot(a.x - x, a.y - y);

export interface Count { runs: number; hit: number; blocked: number; stepped: number; crashed: number; tripped: number; dropped: number; cut: number; lifts: number; stopped: number; blown: number; camp: number; taken: number; lost: number[]; hp: number; downs: number; secs: number; cleared: number; broke: number; ranks: number; shots: number }
const none = (): Count => ({ runs: 0, hit: 0, blocked: 0, stepped: 0, crashed: 0, tripped: 0, dropped: 0, cut: 0, lifts: 0, stopped: 0, blown: 0, camp: 0, taken: 0, lost: [], hp: 0, downs: 0, secs: 0, cleared: 0, broke: 0, ranks: 0, shots: 0 });

export function meet(kind: Kind, cls: HeroClass, o: { level: number; seed: number; player: string; kit?: WeaponId; skill?: string; secs: number; say?: boolean }): Count {
  store.clear();
  const g = new Game(), c = none(), q = MEET[kind];
  g.create(cls, 'BOT');
  if (g.mode === 'wood') g.skipWood();
  const play = new SelfPlay(g, { scenario: 'land:valley', kit: o.kit, skill: o.skill, party: 1, level: o.level, gear: gearKind('', o.level), player: playerKind(o.player), seed: o.seed, most: o.secs, undying: true } as never);
  let pack = -1;
  (play as unknown as { sc: { prep: (r: ArenaRoom) => { x: number; y: number } } }).sc.prep = (room) => {
    const near = room.allEnemies.reduce((a, b) => (far(b, q.at[0], q.at[1]) < far(a, q.at[0], q.at[1]) ? b : a));
    pack = near.pack!;
    room.enemies = room.enemies.filter((e) => e.pack === pack || (q.others && far(e, q.at[0], q.at[1]) < 90 && far(e, q.from[0], q.from[1]) > 40));
    // (A little to one side or the other, and further on or back, by the seed: no two the same.)
    return { x: q.from[0] + Math.sin(o.seed * 2.4) * 2.5, y: q.from[1] + Math.cos(o.seed * 1.7) * 4 };
  };
  const live = new Map<number, { a: EnemyAttack; hp: number }>(), called = new Set<number>(), done = new WeakSet<object>();
  let hp = 0, h: Hero | undefined;
  for (let n = 0; n < o.secs / TICK; n++) {
    const it = play.intent();
    h = g.hero;
    hp = h.hp;
    const ev = g.step(TICK, it), room = g.room;
    play.heard(ev, TICK);
    if (pack < 0) continue;
    c.hp = h.maxHp, c.secs += TICK;
    for (const x of ev) {
      if (x.k === 'horn') c.lifts++;
      if (x.k === 'horncut') c.stopped++;
      if (x.k === 'called') c.blown++;
      if (x.k === 'hit' && x.on === 'hero') (c.taken += x.n), x.src === 'charge' && c.lost.push(x.n), x.src === 'shot' && c.shots++;
      if (x.k === 'down') c.downs++;
      if (o.say && ['horn', 'horncut', 'called', 'hit', 'stunned', 'dodge', 'block', 'spotted', 'down'].includes(x.k) && !(x.k === 'hit' && x.on !== 'hero')) console.log(room.time.toFixed(2), JSON.stringify(x).slice(0, 110));
    }
    for (const e of room.allEnemies) {
      const a = e.attack, was = live.get(e.id);
      if (a?.run && was?.a !== a) c.runs++, live.set(e.id, { a, hp: e.hp }), o.say && console.log(room.time.toFixed(2), 'RUN from', far(e, h.x, h.y).toFixed(1));
      const w = live.get(e.id);
      if (w && !done.has(w.a) && (e.attack !== w.a || w.a.t >= w.a.windup + w.a.active)) {
        done.add(w.a);
        const how = w.a.hit?.length ? (ev.some((x) => x.k === 'block') || h.blocking ? 'blocked' : 'hit') : isDead(e) ? 'dropped' : e.act === 'stunned' ? (ev.some((x) => x.k === 'slip') ? 'stepped' : 'crashed') : e.act === 'flinch' ? 'tripped' : e.attack === w.a ? 'stepped' : 'cut';
        c[how]++;
        if (o.say) console.log(room.time.toFixed(2), 'RUN', how, 'hp', hp, '->', h.hp, e.act, e.attack?.kind ?? '-', 'foe hp', e.hp, 'at', far(e, h.x, h.y).toFixed(1), ev.map((x) => x.k).join());
      }
      if (e.called && !called.has(e.pack!)) called.add(e.pack!), c.camp++;
    }
    const mine = room.allEnemies.filter((e) => e.pack === pack);
    if (!c.broke && mine.some((e) => e.line?.n === 0)) c.broke = c.secs;
    c.ranks = mine.filter((e) => e.role === 'rank' && !isDead(e)).length;
    if (mine.every(isDead) && !room.allEnemies.some((e) => !isDead(e) && (e.called || e.alert === true))) { c.cleared = 1; break; }
  }
  return c;
}

export function main(argv: string[]): void {
  const flag = (k: string, d: string) => argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d, pick = argv.find((a) => !a.startsWith('--')) ?? 'all';
  OPEN_SENSE.on = !argv.includes('--plain');
  const seeds = Number(flag('seeds', '8')), kit = flag('kit', '') as WeaponId | '';
  for (const kind of (pick === 'all' ? Object.keys(MEET) : [pick]) as Kind[]) for (const cls of flag('class', 'WARRIOR,RANGER,ROGUE').split(',') as HeroClass[]) for (const level of flag('levels', '1,3,5').split(',').map(Number)) {
    const t = none();
    for (let s = 1; s <= seeds; s++) {
      const c = meet(kind, cls, { level, seed: s, player: flag('player', 'average'), kit: kit || undefined, skill: flag('skill', '') || undefined, secs: Number(flag('secs', '60')), say: argv.includes('--say') });
      for (const k of Object.keys(t) as (keyof Count)[]) if (k === 'lost') t.lost.push(...c.lost); else t[k] += c[k] as number;
    }
    const m = (v: number) => (v / seeds).toFixed(1), run = `runs ${t.runs}: hit ${t.hit}, on the shield ${t.blocked}, stepped off ${t.stepped}, into something ${t.crashed}, tripped ${t.tripped}, dropped ${t.dropped}, else ${t.cut}; each ${t.lost.length ? (t.lost.reduce((a, b) => a + b, 0) / t.lost.length).toFixed(0) : '-'} of ${m(t.hp)}`;
    const horn = `lifts ${t.lifts}: stopped ${t.stopped}, blown ${t.blown}, camps come ${t.camp}`, line = `broke ${t.broke ? 'at ' + m(t.broke) + ' s' : 'never'}, arrows in ${t.shots}`;
    console.log(`${kind} ${cls}${kit ? ' ' + kit : ''} L${level}: ${kind.startsWith('runner') ? run : kind === 'horn' ? horn + (t.runs ? '; ' + run : '') : line} | took ${m(t.taken)}, downs ${m(t.downs)}, cleared ${t.cleared}/${seeds} in ${m(t.secs)} s`);
  }
  void WEAPONS;
}
