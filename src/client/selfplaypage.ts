/**
 * Self-play in the page (docs/selfplay.md), loaded only under ?hero=WARRIOR&selfplay=<scenario> (main.ts), so the
 * game's own bundle doesn't grow. The bot's brain drives this page's hero: each frame its Intent takes the place of
 * the stick, the aim and the held buttons, and its presses are added to the page's own counters, as a key or a
 * button does it. scripts/watch.cjs opens the page, steps its clock, takes the pictures and reads
 * `window.__selfplay` for the report.
 * Address: selfplay=<scenario>, kit=, skill=, party=, level=, gear=, seed=, most= (seconds), undying, daylight,
 * pose=<leap|counter|pounce|claws|a boss move's name> (selfplaypose.ts), pose=gob-<what>&foe=<sort> (selfplaygob.ts).
 */
import type { RelicId, WeaponId } from '../shared/tuning';
import { isDead } from '../sim/damage';
import type { Intent } from '../sim/types';
import type { GearKind } from '../sim/bot/gearbot';
import type { Game } from './game';
import { loading } from './loadpage';
import { SelfPlay } from './selfplay';
import { HERO_POSES, Pose } from './selfplaypose';
import { GobPose, isGobPose } from './selfplaygob';

const SEQS = ['attackSeq', 'rollSeq', 'grabSeq', 'relicSeq', 'signSeq', 'potionSeq'] as const;

/** The bot's Intent laid over the page's own: its stick, aim and holds; its presses added to the page's. */
function merge(live: Intent, bot: Intent): Intent {
  const out: Intent = { ...live, mx: bot.mx, my: bot.my, ax: bot.ax, ay: bot.ay, attack: bot.attack, block: bot.block, reload: !!bot.reload, sax: bot.sax, say: bot.say, rdx: bot.rdx, rdy: bot.rdy };
  for (const k of SEQS) out[k] = (live[k] ?? 0) + (bot[k] ?? 0);
  return out;
}

/** Start the scenario the address asks for; returns what main.ts calls each frame with the Intent it read. */
export function startSelfplay(game: Game): (live: Intent) => Intent {
  const q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d) || d;
  const poseName = q.get('pose') ?? '', gob = isGobPose(poseName), heroPose = gob || HERO_POSES.includes(poseName);
  const play = new SelfPlay(game, {
    scenario: heroPose ? 'job:short' : q.get('selfplay') || 'doorkeepers', kit: (q.get('kit') || undefined) as WeaponId | undefined, skill: (q.get('skill') || undefined) as RelicId | undefined,
    party: heroPose ? 1 : Math.max(1, Math.min(4, num('party', 1))), level: num('level', 1), gear: (q.get('gear') || undefined) as GearKind | undefined, seed: num('seed', 1), most: num('most', 600), undying: q.has('undying') || !!poseName, daylight: q.has('daylight'),
  });
  // (A goblin's own strip, selfplaygob.ts: `foe=<kind>:<variant>:<affixes>`.)
  const pose = gob ? new GobPose(poseName, q.get('foe') || 'scrapper', game, q.get('way') ?? '') : poseName ? new Pose(poseName, game) : null;
  const step = game.step.bind(game);
  game.step = (dt, intent) => {
    const ev = step(dt, intent);
    if (pose instanceof GobPose && ready()) pose.after();
    play.heard(ev, dt);
    return ev;
  };
  const ready = () => game.mode === 'run' && !loading.holding();
  // Where a figure stands on the screen (CSS pixels), for a close-up: the hero, or the boss (a pose's own goblin).
  const at = (who: string): [number, number] | null => {
    const views = (window as unknown as { __views: { tileScreen(x: number, y: number, up: number): [number, number] } }).__views, room = game.room;
    const boss = pose?.focus ?? room.enemies.find((e) => (e.boss || e.champ) && !isDead(e)) ?? room.enemies.find((e) => e.name && !isDead(e));
    // (A champion called and not yet in: the way it is coming by.)
    const f = who === 'boss' ? boss ?? (room.champ && !room.champ.paid ? room.champ : undefined) : game.hero;
    return f ? views.tileScreen(f.x, f.y, 0.5) : null;
  };
  const state = () => {
    if (pose) return pose.state();
    const h = game.hero, b = game.room.enemies.filter((e) => (e.boss || e.name || e.champ) && !isDead(e));
    return `hp ${Math.max(0, Math.round(h.hp))}/${h.maxHp} ${h.act}${b.length ? ' | ' + b.map((e) => `${e.name ?? (e.champ ? 'champion ' + e.champ.id : e.kind)} ${Math.round((100 * e.hp) / e.maxHp)}%${e.attack ? ' ' + (e.attack.boss ?? e.attack.champ ?? e.attack.kind) : ''}`).join(', ') : ''}`;
  };
  Object.assign(window, { __selfplay: { ready, at, state, done: () => play.done, report: () => play.report(), acting: () => (pose ? pose.acting : true), time: () => game.room.time, /** A champion called into the room (scripts/watch.cjs --from=champion). */ champ: () => game.room.champ?.callAt !== undefined } });
  // (Under the loading page the bot stands still, its presses so far kept, so none fires again.)
  let last: Intent | null = null;
  return (live) => {
    if (ready()) last = pose?.intent() ?? play.intent();
    else if (last) last = { ...last, mx: 0, my: 0, attack: false, block: false };
    return last ? merge(live, last) : live;
  };
}
