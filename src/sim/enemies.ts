/** Enemies' turns: the goblin butcher, goblin scrappers, and the two training dummies. */
import { afoot } from './afoot';
import { stepTask } from './tasks';
import { blinded, stumble } from './rangershots';
import { decoy, wildHits, WILD } from './confuse';
import { pinnedBehind } from './pinned';
import { lure, seenFrom } from './lantern';
import { visible } from './flasks';
import { HUNGRY_FX, wears } from './hungry';
import { collide, currentMap, wadeAt } from '../shared/arena';
import { FRIENDLY, DECOY, ALERT, ARCHER, HEIGHT, BUTCHER, BROOD, NEST, SPIDER, DRUMMER, HEXER, FROST, KNOCK, NET, SCRAPPER, SWING_DUMMY, TRAIT, BANNER, LOGS, NETTER, type EnemyAttackSpec, type EnemySpec, VARIANTS, STEALTH, CLASS_DODGES, WEAPONS, HOBBLE, STILL, MEAL, ICE, WOOD_EASE, SURVIVOR, THROWN } from '../shared/tuning';
import type { Rng } from '../shared/rng';
import { hexFriendly, isBackline, stepBackline } from './backline';
import { shove, slide } from './bodies';
import { behindShield, shieldIn } from './behindshield';
import { attackCovers, hitHero } from './combat';
import { hurtSurvivor, waiting } from './survivors';
import { lateCount } from './latelist';
import { sneakSight } from './knacks';
import { damage, frozen, isDead, kill, snared } from './damage';
import { shatter } from './elements';
import { hamstrung } from './claws';
import { has } from './traits';
import { hunt } from './spiders';
import { glowIn, sightIn } from '../shared/timeofday';
import { noticeFor, reachFor } from '../shared/sky';
import type { Enemy, EnemyAttack, FightEvent, Hero, Survivor } from './types';
import { stepMeal } from './meal';
import { isRound } from './types';
import { vanished } from './rogue';
import { seek } from './unseen';
import { smokeBlind, stumbleBlind } from './smokebomb';
import { wayTo } from './pathing';
import { hearFrom, samePack } from './packs';
import { stepOwn } from './ownfoes';
import type { Noose } from './snares';
import { netted } from './netter';
import { blindNotice } from './blind';
import { tauntTarget } from './taunt';
import { CALTROPS } from '../shared/ladder';
import type { Slick } from './oil';
import { gather, rushClock, rushLocked } from './rushguard';
import { count, dealt } from './score';
import { chalkTarget } from './chalker';
import { chaseOn, flankTo, fleeing, rangedPull, sprinting, sprintPace } from './chase';
import { stomp } from './bigone';
import { atLip, reachShift } from './highrange';
import { THEIRS, bowing, hearing, running, seeing } from '../shared/vale/reach';
import { standHeld } from './pacing';
import { stepLurk } from './lurk';
import { mistReach, mistSight } from '../shared/fenmist';
import { LEAP, RUNSTAB } from '../shared/threat';
import { PLANKER } from '../shared/meaty';
import { gorges, quicken, quickPace, quickPause } from './elite';
import { edgePause, edgeWind } from './deepedge';
import { flyPounce } from './meaty2';
import { champMove, entering } from './champmove';
import { calling, standCall } from './hornblow';
import { DOORKEEPERS } from '../shared/bosstune';
import { clockHolds, trackAim } from './bosskit';
import { keeperPause, stepKeeper } from './doorkeepers';
import { bossStun } from './poise';
import { markSum } from '../shared/deepmarks';
import { hunted, seenBy } from './bites';
import { stepHoming } from './homing';
import { chainUp, nextInChain } from './foechain';
import { flankSpot } from './flank';
import { FLANK_PACK } from '../shared/foepatterns';
import { spinOn, throwAt, volleyWith, whirlAt } from './foethrow';
import { deepAhead, flung, intoWater, stepDrown } from './drown';
import { RUNNER, farSight, rearSight } from '../shared/vale/foes';
import { openTurn } from './openground';
import { stepRun } from './spearrun';
import { stepCalled } from './valecamp';
import { inLine } from './valeline';

/** The room's oil slicks, for the torch-bearers (the room sets it before its goblins move). */
/** `pace`: this room plays the pacing rules (sim/pacing.ts, chase.ts): a job's or an expedition's, not the wood or the yard. */
/** `bosses`: this room has bosses of the kit (sim/bosskit.ts): one clock a hero holds the hungry near them. */
export const OWN_KIT: { slicks: Slick[]; freed: Survivor[]; foes: Enemy[]; all: Enemy[]; nooses: Noose[]; pace: boolean; bosses: boolean } = { slicks: [], freed: [], foes: [], all: [], nooses: [], pace: false, bosses: false };

const SPECS: Partial<Record<Enemy['kind'], EnemySpec>> = { butcher: BUTCHER, scrapper: SCRAPPER, spider: SPIDER, brood: BROOD };

export function newEnemy(id: number, kind: Enemy['kind'], x: number, y: number): Enemy {
  const s = SPECS[kind];
  const hp = s ? s.hp : kind === 'nest' ? NEST.hp : 999;
  const e: Enemy = {
    id, kind, x, y, kvx: 0, kvy: 0, fx: 0, fy: 1, hp, maxHp: hp, radius: s ? s.radius : 0.4, weight: s ? s.weight : Infinity,
    act: s ? 'chase' : 'idle', actT: 0, actDur: 0, attack: null, cooldown: Math.min(1 + id * 0.4, 2), hitstop: 0, hitAt: -9, moving: false, home: { x, y }, corpse: '',
    burnUntil: 0, burnNext: 0, chillUntil: 0, frozenUntil: 0, snareUntil: 0, lastBy: '', death: '', respawns: true, z: 0,
  };
  // A nest: rooted, asleep till a hero comes near (sim/spiders.ts).
  if (kind === 'nest') Object.assign(e, { radius: NEST.radius, nextWave: -1, had: 0, lighter: '', lightT: 0, ashAt: 0 });
  // Spiders come in late and in numbers: their first move isn't held back by how many came before.
  if (kind === 'spider' || kind === 'brood') e.cooldown = 1 + (id % 4) * 0.3;
  return e;
}

function nearest(e: Enemy, heroes: Hero[], now: number): Hero | null {
  // Taunted: it comes for the Warrior who roared, while it lasts (sim/taunt.ts).
  const taunter = tauntTarget(e, heroes, now);
  if (taunter) return taunter;
  // Turned on a hero by a chalker's fifth stroke: that hero, while it lasts (sim/chalker.ts).
  const chalked = chalkTarget(e, heroes, now);
  if (chalked) return chalked;
  let best: Hero | null = null, bd = Infinity;
  for (const h of heroes) {
    if (h.act === 'down') continue;
    // The Butcher's Apron: they come for you first; a named butcher looks at no one else.
    const apron = wears(h, 'apron') ? (e.name ? 999 : HUNGRY_FX.lure) : 0;
    // A netted hero: they all come for them (sim/netter.ts).
    // Archers and throwers look first for whoever's running in the open (sim/chase.ts).
    const raw = Math.hypot(h.x - e.x, h.y - e.y), d = raw - lure(h) - apron - hunted(e, h) - (netted(h, now) ? NETTER.lure : 0) - (OWN_KIT.pace ? rangedPull(e, h) : 0);
    if (!visible(h, raw, now) || vanished(h, now) || smokeBlind(e, raw, now)) continue;
    if (d < bd) (bd = d), (best = h);
    // A Mage's blink image draws them off while it lasts: they swing at where you were.
    if (h.decoyUntil > now) {
      const dd = Math.hypot(h.decoyX - e.x, h.decoyY - e.y) - DECOY.lure;
      if (dd < bd) (bd = dd), (best = { ...h, x: h.decoyX, y: h.decoyY });
    }
  }
  // The freed making for the way out (sim/survivors.ts): a goblin goes for one nearer it than any hero.
  for (const s of OWN_KIT.freed) {
    if (!waiting(s) || s.led || s.stay || s.netted || !best && !heroes.length || (s.z ?? 0) !== (e.z ?? 0)) continue;
    const d = Math.hypot(s.x - e.x, s.y - e.y) + SURVIVOR.prey;
    if (d < bd) (bd = d), (best = { ...(best ?? heroes[0]), id: 's:' + s.id, x: s.x, y: s.y, z: s.z ?? 0, act: 'idle' } as Hero);
  }
  return best;
}

/** A blow's live moment on the freed in it (sim/survivors.ts): they take it as a hero would, unguarded. */
function onFreed(e: Enemy, a: EnemyAttack, now: number, ev: FightEvent[]): void {
  if (e.kind === 'dummy' || e.kind === 'swingDummy') return;
  for (const s of OWN_KIT.freed) if (waiting(s) && (s.z ?? 0) === (e.z ?? 0) && attackCovers(a, s as never)) hurtSurvivor(s, a.dmg, '', now, ev, s.x - e.x, s.y - e.y);
}

export function begin(e: Enemy, kind: EnemyAttack['kind'], s: EnemyAttackSpec, target: Hero, ev: FightEvent[]): void {
  // One clock a hero: a boss winding up at them, and the hungry near them hold their blows (sim/bosskit.ts).
  if (OWN_KIT.bosses && clockHolds(e, target, OWN_KIT.foes)) return;
  const dx = target.x - e.x, dy = target.y - e.y, l = Math.hypot(dx, dy) || 1;
  e.fx = dx / l;
  e.fy = dy / l;
  const ahead = s.ahead ?? 0;
  e.attack = {
    kind, aimed: target.id, t: 0, windup: s.windup, active: s.active, recover: s.recover, dmg: s.dmg, knock: s.knock, unblockable: s.unblockable,
    dx: e.fx, dy: e.fy, ox: e.x, oy: e.y, range: s.range ?? 0, arc: s.arc ?? 0,
    cx: e.x + e.fx * ahead, cy: e.y + e.fy * ahead, radius: s.radius ?? 0, done: false,
  };
  // The wood's drilled goblins wind up slower and hit softer, so there's time to read the blow; the Stoker
  // slower too (a first run: WOOD_EASE).
  if (e.drill) (e.attack.windup *= WOOD_EASE.windup), (e.attack.dmg = Math.max(1, Math.round(e.attack.dmg * WOOD_EASE.dmg)));
  if (e.variant === 'stoker') e.attack.windup *= WOOD_EASE.stoker;
  // Roused by a drum: quicker to the blow, and it lands harder (locked here, so the telegraph holds).
  if (e.roused) (e.attack.windup *= DRUMMER.rouse.windup), (e.attack.dmg = Math.round(e.attack.dmg * DRUMMER.rouse.dmg));
  // Near a banner: the same, its own way (sim/banner.ts).
  if (e.heart) (e.attack.windup *= BANNER.heart.windup), (e.attack.dmg = Math.round(e.attack.dmg * BANNER.heart.dmg));
  // FED off a body: the same again (sim/meal.ts).
  if (e.fed) (e.attack.windup *= MEAL.fed.windup), (e.attack.dmg = Math.round(e.attack.dmg * MEAL.fed.dmg));
  // A boss in its fury reaches as far as its size (shared/fury.ts reachFor): the blow and its floor alike.
  if (e.reach) {
    const a = e.attack;
    (a.range *= e.reach), (a.radius *= e.reach), (a.cx = e.x + e.fx * ahead * e.reach), (a.cy = e.y + e.fy * ahead * e.reach);
  }
  // A bigger or stronger party, or a BIG ONE: it hits harder (sim/packs.ts, shared/threat.ts), locked in here too.
  if (e.harm) e.attack.dmg = Math.round(e.attack.dmg * e.harm);
  // An elite that's Quick: a shorter wind-up, never under the floors (sim/elite.ts).
  if (e.elite) quicken(e, e.attack);
  // A Deep floor: quicker to the blow again (sim/deepedge.ts).
  edgeWind(e, e.attack);
  e.act = 'attack';
  e.actT = 0;
  ev.push({ k: 'windup', x: e.x, y: e.y, kind });
}

/** Run an attack in progress; true when it has finished (or was parried away). */
function runAttack(e: Enemy, heroes: Hero[], now: number, dt: number, ev: FightEvent[], others: Enemy[] = []): boolean {
  const a = e.attack!;
  // Chilled: the wind-up drags (the telegraph fills at the same slowed pace, so what you see holds).
  // A pack rush's blow keeps the rush's own clock, so every one of them lands together (sim/rushguard.ts).
  a.t = rushClock(a, now) ?? a.t + (a.t < a.windup && e.chillUntil > now ? dt * FROST.windup : dt);
  // Netted: no running at you and no throwing the hook. Whatever it was winding up for is lost.
  if ((a.kind === 'charge' || a.kind === 'draw') && e.snareUntil > now) return ev.push({ k: 'snared', x: e.x, y: e.y }), (e.strung = undefined), true;
  if (a.run) return stepRun(e, a, heroes, now, dt, ev, others);
  if (a.kind === 'charge' || a.kind === 'pounce') return runCharge(e, a, heroes, now, ev, others);
  if (!a.done && a.t >= a.windup) {
    a.done = true;
    const round = isRound(a.kind);
    ev.push({ k: 'impact', x: round ? a.cx : e.x, y: round ? a.cy : e.y, kind: a.kind, ...(a.pot ? { pot: true } : {}), ...(a.stone ? { stone: true } : {}) });
    // Blows land on your own level; arrows reach up and down.
    const before = heroes.map((h) => h.hp), waiting = lateCount();
    // (A skimmer's pour lands on the water, on nobody: sim/drift.ts.)
    // (An arrow stops on the first raised shield in its way: sim/behindshield.ts.)
    const shield = a.kind === 'shot' ? shieldIn(e, a, heroes) : undefined;
    for (const h of heroes) if (a.kind !== 'pour' && (a.kind === 'shot' || (h.z ?? 0) === (e.z ?? 0)) && !behindShield(e, shield, h)) hitHero(e, a, h, now, ev, heroes);
    if (a.kind !== 'pour') onFreed(e, a, now, ev);
    if (e.attack === null) return true;
    // Their own get in the way: a missed arrow takes the first goblin in its line; a butcher's blow
    // lands on any small goblin under it. (An arrow waiting on a friend's word went to them: sim/latelist.ts.)
    // (A blow begun blind lands on any goblin under it: sim/confuse.ts.)
    if (a.aimed === WILD) wildHits(e, a, others, now, ev, covers);
    else if (a.kind === 'hex') hexFriendly(e, a, others, now, ev);
    else friendly(e, a, others, !!shield || heroes.some((h, i) => h.hp < before[i]) || lateCount() > waiting, now, ev);
  }
  return a.t >= a.windup + a.active + a.recover;
}

/** The charge: it runs the line it showed you, through anyone on it (once each), and stops at the end. */
function runCharge(e: Enemy, a: EnemyAttack, heroes: Hero[], now: number, ev: FightEvent[], others: Enemy[]): boolean {
  const going = a.t >= a.windup && a.t < a.windup + a.active, speed = a.range / a.active;
  if (going && !a.done) (a.done = true), ev.push({ k: 'impact', x: e.x, y: e.y, kind: a.kind });
  e.kvx = going ? a.dx * speed : 0;
  e.kvy = going ? a.dy * speed : 0;
  e.moving = going;
  if (going) {
    a.cx = e.x + a.dx * 0.4 + (a.mid?.[0] ?? 0);
    a.cy = e.y + a.dy * 0.4 + (a.mid?.[1] ?? 0);
    for (const h of heroes) if (!(a.hit ??= []).includes(h.id) && (h.z ?? 0) === (e.z ?? 0) && attackCovers(a, h)) {
      a.hit.push(h.id);
      // A boss's charge into a hero held against a wall or post: softer, and it stops there (sim/pinned.ts).
      const pin = !!e.boss && a.boss === 'charge' && pinnedBehind(h, a.dx, a.dy), full = a.dmg;
      if (pin) a.dmg = Math.round(full * DOORKEEPERS.pinned.dmg);
      hitHero(e, a, h, now, ev, heroes);
      if (pin && e.attack === a) (a.dmg = full), (a.t = a.windup + a.active), (e.kvx = e.kvy = 0);
    }
    if (a.aimed === WILD) wildHits(e, a, others, now, ev, covers);
    // Its own in the way go flying.
    if (a.kind === 'charge') for (const o of others) if (o !== e && o.kind === 'scrapper' && !isDead(o) && !a.hit!.includes('g' + o.id) && attackCovers(a, o as unknown as Hero)) a.hit!.push('g' + o.id), damage(o, Math.round(a.dmg * FRIENDLY.blow), now, ev, { heavy: true, how: 'burst' }), shove(o, a.dx, a.dy, a.knock, o.weight);
    if (e.attack === null) return true;
  }
  // Ran its line and missed the one it was meant for: if that's a hero with no dodge, they stepped out.
  if (a.t >= a.windup + a.active && !a.missed) {
    a.missed = true;
    const h = heroes.find((x) => x.id === a.aimed);
    if (h && !(a.hit ?? []).includes(h.id) && h.act !== 'down' && !CLASS_DODGES[WEAPONS[h.weapon].cls]) ev.push({ k: 'dodge', x: h.x, y: h.y }), count(h.id, 'dodges');
  }
  return a.t >= a.windup + a.active + a.recover;
}

const covers = (a: EnemyAttack, o: Enemy) => attackCovers(a, o as unknown as Hero);

/** Goblins hit by their own: an arrow that missed you, or a butcher's sweep, slam or charge. */
function friendly(e: Enemy, a: EnemyAttack, others: Enemy[], landed: boolean, now: number, ev: FightEvent[]): void {
  const near = others.filter((o) => o !== e && !isDead(o) && o.kind === 'scrapper' && (o.z ?? 0) === (e.z ?? 0) && !(e.line && o.pack === e.pack && inLine(o)));
  if (a.kind === 'shot') {
    if (landed) return;
    const inLine = near.filter((o) => attackCovers(a, o as unknown as Hero)).sort((p, q) => Math.hypot(p.x - e.x, p.y - e.y) - Math.hypot(q.x - e.x, q.y - e.y));
    if (inLine[0]) damage(inLine[0], Math.round(a.dmg * FRIENDLY.shot), now, ev, { src: 'arrow', how: 'fall' });
    return;
  }
  if (e.kind !== 'butcher') return;
  for (const o of near) if (attackCovers(a, o as unknown as Hero)) damage(o, Math.round(a.dmg * FRIENDLY.blow), now, ev, { heavy: true, how: 'burst' }), shove(o, o.x - e.x, o.y - e.y, a.knock, o.weight);
}

const after = (e: Enemy) => (e.kind === 'swingDummy' || e.kind === 'dummy' ? 'idle' : 'chase');

export function stepEnemy(e: Enemy, heroes: Hero[], rng: Rng, now: number, dt: number, ev: FightEvent[], others: Enemy[] = []): void {
  // Dead for good and lying still: its clocks stop (nothing changes, so nothing is sent).
  if (e.act === 'dead' && !e.respawns && e.actT >= STILL) return;
  if (e.hitstop > 0 && !rushLocked(e)) return void (e.hitstop -= dt);
  if (e.hitstop > 0) e.hitstop -= dt;
  // Lying hidden in Fenmere's reeds: its clocks stop till it's sprung (nothing changes, so nothing is sent: sim/lurk.ts).
  if (e.task?.k === 'lurk' && e.task.up === undefined && stepLurk(e, heroes, others, now, ev)) return;
  e.actT += dt;
  e.moving = false;
  e.cooldown -= dt;
  const spec = SPECS[e.kind];
  if (e.act === 'carried') return;
  if (e.act === 'pinned') {
    if (e.actT >= e.actDur) Object.assign(e, { act: 'flinch', actT: 0, actDur: 0.4 });
    return;
  }
  if (e.act === 'dead') {
    // Killed by a blow, a small one slides on a little way (SPLAT).
    if (e.kvx || e.kvy) slide(e, e.radius, dt);
    if (e.respawns && e.actT >= e.actDur) Object.assign(e, { act: 'chase', hp: e.maxHp, x: e.home.x, y: e.home.y, kvx: 0, kvy: 0, actT: 0, cooldown: 1.5, corpse: '', death: '' });
    return;
  }
  // A nest never moves; its waves are the room's (sim/spiders.ts stepNests).
  if (e.kind === 'nest') return;
  // Thrown in the water: struggling till it goes under or a pike takes it (sim/drown.ts).
  if (stepDrown(e, now, ev)) return;
  if (spec) {
    const vx0 = e.kvx, vy0 = e.kvy, wasFlung = flung(e, now);
    const hit = slide(e, e.radius, dt);
    // Thrown into deep water: in it goes (sim/drown.ts).
    const pool = hit && wasFlung ? deepAhead(e, vx0, vy0) : null;
    if (pool) return intoWater(e, vx0, vy0, pool, now, rng, ev);
    // A spider's pounce into a wall just stops it.
    if (hit && e.attack?.kind === 'pounce') e.kvx = e.kvy = 0;
    // (A boss carried along in its partner's lock, or shoved, just stops at the wall: only its own charge is stopped hard.)
    else if (hit && e.boss && !(e.attack?.kind === 'charge' && e.attack.t >= e.attack.windup)) e.kvx = e.kvy = 0;
    else if (hit) {
      const ice = frozen(e, now), by = heroes.find((h) => h.id === e.lastBy);
      // CRUSHING: whoever threw it there makes the wall hurt more. Thrown there, far more (THROWN).
      const n = (wasFlung ? THROWN.wall : KNOCK.wallDmg) * (by && has(by, 'crushing') ? TRAIT.crushing : 1);
      e.hp -= n;
      e.hitAt = now;
      dealt(e, e.lastBy, n);
      ev.push({ k: 'wallhit', x: e.x, y: e.y });
      ev.push({ k: 'hit', x: e.x, y: e.y, n, heavy: n > KNOCK.wallDmg, on: 'enemy' });
      if (e.hp <= 0) return kill(e, ev, 'burst', e.kvx, e.kvy);
      // Charged into a wall or a tree: it stuns itself.
      // (A boss's charge: stuck DOORKEEPERS.stuck, the punish; its lock stops as its shove would.)
      if (e.boss && e.attack?.kind === 'charge' && e.attack.t >= e.attack.windup) return void (bossStun(e, e.attack.boss === 'lock' ? DOORKEEPERS.lock.recover : DOORKEEPERS.stuck), ev.push({ k: 'stunned', x: e.x, y: e.y }));
      if (e.attack?.kind === 'charge' && e.attack.t >= e.attack.windup) {
        Object.assign(e, { attack: null, act: 'stunned', actT: 0, actDur: e.attack.run ? RUNNER.wall : e.variant === 'log' ? LOGS.stun : VARIANTS.stoker.chargeStun, kvx: 0, kvy: 0 });
        ev.push({ k: 'stunned', x: e.x, y: e.y });
        return;
      }
      // Thrown frozen into a wall: it breaks.
      if (ice) shatter(e, now, ev);
      if (isDead(e)) return;
      // Thrown into it: stunned a moment, its blow lost (THROWN).
      if (wasFlung) return void (Object.assign(e, { attack: null, act: 'stunned', actT: 0, actDur: THROWN.stun, flung: undefined }), ev.push({ k: 'stunned', x: e.x, y: e.y }));
    }
  }
  // Frozen solid, or a small goblin under a net: slides if thrown, does nothing else.
  if (frozen(e, now) || snared(e, now)) return;
  if (e.act === 'stunned' || e.act === 'flinch') {
    if (e.actT >= e.actDur) Object.assign(e, { act: after(e), actT: 0, cooldown: e.act === 'stunned' ? 0.6 : 0.3 });
    return;
  }
  // A Hornblower blowing its horn: it stands, turned to you, and does nothing else (sim/hornblow.ts).
  if (calling(e, now)) return standCall(e, heroes);
  // A champion come in, holding its beat (sim/champmove.ts).
  if (entering(e, now)) return standCall(e, heroes);
  // Blinded by a longbow's perfect arrow: it gropes about and goes for nobody (sim/rangershots.ts).
  // Blinded: confused, not stunned (sim/confuse.ts). It fights on at a stand-in where it thinks the nearest
  // one is, hero or goblin, and the blow lands on whoever is truly under its floor. Nobody near: it gropes about.
  if (blinded(e, now) && e.act !== 'attack') {
    const d = decoy(e, heroes, others, rng, now);
    if (!d) return void (spec && stumble(e, spec.speed, now, dt));
    heroes = [d];
  }
  if (e.act === 'attack') {
    // A boss's blow turns with its hero for the first part of its wind-up (sim/bosskit.ts).
    if (e.boss && e.attack?.aimed !== WILD) trackAim(e, heroes);
    const over = runAttack(e, heroes, now, dt, ev, others);
    // A whirl turns as it goes (sim/foethrow.ts).
    spinOn(e, dt);
    // A Pouncer through the air, landing as its blow does (sim/meaty2.ts).
    if (e.variant === 'pouncer' || e.champ) flyPounce(e);
    if (over && e.act === 'attack') {
      // The next blow of a string, straight on (sim/foechain.ts).
      if (e.strung && nextInChain(e, heroes, ev)) return;
      // (A Doorkeeper rests less between its blows: sim/doorkeepers.ts keeperPause.)
      Object.assign(e, { attack: null, act: after(e), actT: 0, cooldown: e.variant === 'hexer' ? HEXER.pause : e.attack?.kind === 'spit' ? BROOD.spitPause : e.boss && e.boss.who !== 'hempen' ? keeperPause(e) : spec ? spec.pauseBetween * quickPause(e) * edgePause(e) : SWING_DUMMY.every });
    }
    return;
  }
  // A boss of the kit takes its own turn (sim/doorkeepers.ts).
  // (Everyone it could go for UNSEEN: it looks about where it last saw them: sim/unseen.ts.)
  if (e.boss && e.lost && !heroes.some((h) => h.act !== 'down' && !h.out && !h.unseen && h.id !== 'squire') && spec && seek(e, spec.speed, now, dt, true)) return;
  if (e.boss) return stepKeeper(e, heroes, now, dt, ev, others, () => notice(e, heroes, others, now, ev));
  // Busy at something when you came in (layout 4: sim/tasks.ts): a torch to a wall, the prisoners' rope, a round, a body.
  // Lying in Fenmere's reeds till it's sprung, then standing up out of them (sim/lurk.ts).
  if (e.task?.k === 'lurk' && stepLurk(e, heroes, others, now, ev)) return;
  if (e.task && stepTask(e, heroes, now, dt, ev, () => notice(e, heroes, others, now, ev))) return;
  // Gave up at a way station's edge and walking home (sim/homing.ts).
  if (e.homing && stepHoming(e, dt)) return;
  // Got up at a horn far off, and on the way (sim/valecamp.ts).
  if (e.called && stepCalled(e, heroes, others, now, dt, ev)) return;
  if (e.alert === false && e.feeding) {
    if (!notice(e, heroes, others, now, ev)) return;
    e.feeding = false;
  }
  if (e.alert === false && !notice(e, heroes, others, now, ev)) return e.role === 'rank' || e.role === 'rankbow' ? undefined : wander(e, rng, now, dt);
  // Held back while the screen is full (sim/pacing.ts): it stays at its spot, jeering, and strikes nothing.
  if (e.held) return standHeld(e, heroes);
  // Called into a pack rush: to its place in the fan (sim/packrush.ts).
  if (e.rushTo && gather(e, (e.chillUntil > now ? FROST.slow : 1) * (e.roused ? DRUMMER.rouse.pace : 1), dt)) return;
  // A butcher at the dead, or making for a body (sim/meal.ts).
  if ((e.kind === 'butcher' || gorges(e)) && spec && stepMeal(e, heroes, others, OWN_KIT.freed, spec.speed * (e.chillUntil > now ? FROST.slow : 1), now, dt, ev)) return;
  const t = nearest(e, heroes, now);
  if (e.lost && (t ? ((e.lost = null), false) : spec && seek(e, spec.speed, now, dt))) return;
  // Lost in a smoke bomb's smoke: stumbling, the big ones swinging blind (sim/smokebomb.ts).
  if (!t && spec && (e.smokedUntil ?? -9) > now && e.kind !== 'dummy' && e.kind !== 'swingDummy') return stumbleBlind(e, now, dt, ev);
  if (!t || e.kind === 'dummy') return;
  const d = Math.hypot(t.x - e.x, t.y - e.y);
  if (e.kind === 'swingDummy') {
    if (d <= SWING_DUMMY.reach && e.cooldown <= 0) begin(e, 'swing', SWING_DUMMY.swing, t, ev);
    return;
  }
  if (!spec) return;
  // The valley's runner, horn blower and shield line (sim/openground.ts).
  if (currentMap().vale && openTurn(e, t, d, heroes, others, OWN_KIT.all, now, dt, ev)) return;
  // On any level, round water and anything long in the way, up a slope or off a face to another level: by the
  // ford, the bridge, the gap (sim/pathing.ts). An archer just faces you and shoots.
  const level = (t.z ?? 0) === (e.z ?? 0), via = !level && !e.bow;
  const go = !e.bow ? wayTo(e, t.x, t.y, t.z ?? 0) : t;
  // (In the valley, run at from far off, they weave: a long shot has to be led. shared/vale/reach.ts.)
  const far = !e.boss && !e.bow && running(currentMap(), Math.hypot(t.x - e.x, t.y - e.y)) > 1, wv = far ? THEIRS.weave * Math.sin(now * THEIRS.turns + e.id * 1.9) : 0;
  const gx = go.x - (go.y - e.y) * wv, gy = go.y + (go.x - e.x) * wv, gd = Math.hypot(gx - e.x, gy - e.y) || 1;
  // Turn toward where it's going at this enemy's own pace; it only attacks once it faces you.
  const ux = (gx - e.x) / gd, uy = (gy - e.y) / gd;
  const want = Math.atan2(uy, ux), have = Math.atan2(e.fy, e.fx);
  let diff = want - have;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  // (A boss in its FURY walks faster: shared/fury.ts.)
  const slow = (e.stride ?? 1) * (e.chillUntil > now ? FROST.slow : 1) * (e.snareUntil > now ? NET.slow : 1) * (e.roused ? DRUMMER.rouse.pace : 1) * ((e.hobbleUntil ?? -9) > now ? HOBBLE.slow : 1) * ((e.caltropUntil ?? -9) > now ? CALTROPS.slow : 1) * (e.fed ? MEAL.fed.pace : 1) * quickPace(e) * hamstrung(e, now) * (e.boss ? 1 : running(currentMap(), Math.hypot(t.x - e.x, t.y - e.y)));
  // (A Planker and a shield-bearer turn their boards slowly: get round them.)
  const rate = e.variant === 'log' ? LOGS.turn : e.variant === 'planker' ? PLANKER.turn : e.variant === 'shield' ? VARIANTS.shield.turn : spec.turn, turn = Math.max(-rate * slow * dt, Math.min(rate * slow * dt, diff)), na = have + turn;
  e.fx = Math.cos(na);
  e.fy = Math.sin(na);
  const facing = e.fx * ux + e.fy * uy;
  // A champion's signature move, when it's due (sim/champmove.ts).
  if (e.champ && champMove(e, t, d, level && !via, facing, now, ev)) return;
  // A BIG ONE's stomp, when it's due (sim/bigone.ts).
  if (stomp(e, t, d, level && !via, now, ev)) return;
  // The newer sorts (sim/ownfoes.ts): each its own way.
  if (stepOwn(e, { t, d, level, via: !!via, ux, uy, facing, speed: spec.speed * slow, slow }, heroes, others, rng, now, dt, ev, OWN_KIT)) return;
  if (e.bow) {
    // In fog it shoots, keeps off and comes in at a shorter reach, its telegraph as short (shared/sky.ts).
    // And in Fenmere's mist, the thicker it lies where you stand (shared/fenmist.ts).
    // From a lip above you it reaches further; from below, each level you stand above it is more to cover (sim/highrange.ts).
    const cm = currentMap(), fr = bowing(cm) * reachFor(cm.theme) * (cm.fen || cm.mist ? mistReach(cm, t.x, t.y, now) : 1), tz = t.z ?? 0;
    const lift = reachShift(cm, e, ux, uy, tz), reach = Math.max(Math.min(HEIGHT.least, ARCHER.reach * fr), ARCHER.reach * fr + lift);
    if (d <= reach && e.cooldown <= 0 && facing > 0.9) return begin(e, 'shot', fr !== 1 || lift ? { ...ARCHER.shot, range: Math.max(reach, (ARCHER.shot.range ?? ARCHER.reach) * fr + lift) } : ARCHER.shot, t, ev), volleyWith(e, t, others, rng, ev);
    // Runs from you when you get close on its level (along its perch, up high); comes in if you're far on the ground.
    const back = level && d < ARCHER.keep * fr, on = afoot(e) && d > reach;
    if (back) {
      // Away, and a little to the side, so it doesn't back itself into a corner.
      const side = Math.sin(now * 0.7 + e.id) > 0 ? 1 : -1;
      walk(e, -ux - uy * side * 0.6, -uy + ux * side * 0.6, spec.speed * slow * ARCHER.flee, dt);
    // (Up on a height with you below: it comes to the lip and holds it, never steps off after you.)
    } else if (on && !((e.z ?? 0) > tz && atLip(cm, e, ux, uy))) walk(e, ux, uy, spec.speed * slow * Math.max(0.2, facing), dt);
    return;
  }
  // Spiders (sim/spiders.ts): skitter, circle and pounce; the brood mother bites and spits.
  if (e.kind === 'spider' || e.kind === 'brood') return hunt(e, t, d, ux, uy, facing, spec.speed * slow, level && !via, rng, now, dt, ev);
  // The back of the pack (sim/backline.ts): a hexer or a drummer keeps its distance.
  if (isBackline(e)) return stepBackline(e, t, d, !!via || !level, ux, uy, facing, spec.speed * slow, others, now, dt, ev);
  // The wood's goblins: each fights the way its lesson needs.
  const v = e.variant, reach = v === 'lunger' ? VARIANTS.lunger.reach : v === 'heavy' ? VARIANTS.heavy.reach : spec.reach;
  const netted = e.snareUntil > now, paced = OWN_KIT.pace && level && !via;
  // A pack goes round you before it strikes (sim/flank.ts): to your back and sides, the one in front keeping you busy.
  const round = level && !via && !netted ? flankSpot(e, t, d, reach, others) : null;
  if (round) {
    const to = wayTo(e, round.x, round.y, t.z ?? 0), rx = to.x - e.x, ry = to.y - e.y;
    if (Math.hypot(rx, ry) > 0.15) return walk(e, rx, ry, spec.speed * slow * FLANK_PACK.pace, dt);
  }
  // Kiting answered (sim/chase.ts): the chase clock and its sprint; a lunger leaps at a hero running from it.
  if (paced) chaseOn(e, t, d, reach, true, now);
  if (paced && v === 'lunger' && !netted && e.cooldown <= 0 && facing > 0.85 && d > LEAP.from && d < LEAP.spec.range! - 0.4 && fleeing(t, e)) return begin(e, 'pounce', LEAP.spec, t, ev);
  // The sprint stab: a small knife goblin in its sprint's burst runs straight on into a stab (shared/threat.ts RUNSTAB).
  if (paced && level && (!v || v === 'looter' || v === 'thief' || v === 'lunger') && e.kind === 'scrapper' && !e.bow && !netted && e.cooldown <= 0 && facing > 0.85 && d > RUNSTAB.from && d < RUNSTAB.spec.range! - 0.3 && sprinting(e, now) === 'burst') return begin(e, 'pounce', RUNSTAB.spec, t, ev);
  if (v === 'stoker' && !netted && level && e.cooldown <= 0 && facing > 0.85 && d > VARIANTS.stoker.chargeFrom && d < VARIANTS.stoker.charge.range! - 1 && rng.next() < VARIANTS.stoker.chargeChance) return begin(e, 'charge', VARIANTS.stoker.charge, t, ev);
  if (v === 'stoker' && !netted && level && e.cooldown <= 0 && facing > 0.8 && d > VARIANTS.stoker.drawFrom && d < VARIANTS.stoker.draw.range! - 0.5 && rng.next() < VARIANTS.stoker.drawEvery) return begin(e, 'draw', VARIANTS.stoker.draw, t, ev);
  if (level && d <= reach && e.cooldown <= 0 && facing > 0.75) {
    // A heavy or butcher may whirl (sim/foethrow.ts).
    if (!netted && whirlAt(e, t, rng, ev)) return;
    if (v === 'looter') return begin(e, 'stab', VARIANTS.looter.stab, t, ev);
    if (v === 'lunger') return begin(e, 'stab', VARIANTS.lunger.stab, t, ev);
    if (v === 'heavy') return begin(e, 'cleave', VARIANTS.heavy.swing, t, ev), e.attack && (e.attack.crush = true), chainUp(e, rng);
    if (v === 'stoker') {
      const drop = rng.next() < 0.35;
      return begin(e, drop ? 'slam' : 'cleave', drop ? VARIANTS.stoker.drop : VARIANTS.stoker.sweep, t, ev);
    }
    if (e.kind === 'butcher') {
      const slam = rng.next() < BUTCHER.slamChance;
      begin(e, slam ? 'slam' : 'cleave', slam ? BUTCHER.slam : BUTCHER.cleave, t, ev);
      if (!slam) chainUp(e, rng);
    } else begin(e, 'stab', SCRAPPER.stab, t, ev), chainUp(e, rng);
    return;
  }
  // Out of reach: a stone, a fire pot, a heavy's drag (sim/foethrow.ts).
  if (level && !via && !netted && d > reach && throwAt(e, t, d, facing, rng, now, ev)) return;
  if (via || d > reach * 0.8) {
    // Scrappers sidle a little rather than queueing straight in.
    const side = e.kind === 'scrapper' && !via ? Math.sin(now * 1.3 + e.id * 2) * 0.5 : 0;
    // Walks where it faces: something turning round is slow to come after you.
    const pace = v === 'looter' ? VARIANTS.looter.speed : v === 'heavy' ? VARIANTS.heavy.speed : v === 'shield' ? VARIANTS.shield.speed : 1;
    // A flanker goes wide and ahead to cut them off; a sprint leans, then bursts (sim/chase.ts).
    const wide = paced ? flankTo(e, t, d) : null, wx = wide ? wide.x - e.x : ux - uy * side, wy = wide ? wide.y - e.y : uy + ux * side;
    walk(e, wx, wy, spec.speed * slow * pace * (paced ? sprintPace(e, now) : 1) * Math.max(0.2, facing), dt);
  }
}

/**
 * A goblin at rest looks about: a hero in front of it and near enough (or right behind it), or a fight
 * close by, wakes it, and it shouts the others awake. Returns true when it's awake.
 */
function notice(e: Enemy, heroes: Hero[], others: Enemy[], now: number, ev: FightEvent[]): boolean {
  // The blind hunters never see you: they hear (sim/blind.ts).
  if (e.variant === 'blind') return blindNotice(e, heroes, others, now, ev);
  let seen = false;
  const m = currentMap(), theme = m.theme;
  for (const h of heroes) {
    // (Nothing in this loop writes anything, so once seen the rest can't change the answer.)
    if (seen) break;
    if (h.act === 'down' || h.id === 'squire') continue;
    const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy);
    if (!visible(h, d, now) || vanished(h, now) || smokeBlind(e, d, now)) continue;
    const ahead = (dx * e.fx + dy * e.fy) / (d || 1) > -0.2;
    // Looters picking the dead don't look up until something comes close.
    // Darker hours, less far (shared/timeofday.ts); a censer's glow carries less by day.
    const far = Math.max((e.kind === 'spider' ? SPIDER.sight : ALERT.sight) * seeing(m), m.vale ? farSight(e.role) : 0) * sightIn(theme);
    const sight = e.variant === 'looter' ? 1.6 : e.feeding ? far * 0.5 : ahead ? far : m.vale && farSight(e.role) ? far * rearSight(e.role) : ALERT.behind;
    // Rain covers your feet and fog hides you: noticed from less far (shared/sky.ts).
    // Fenmere's mist hides you too, the thicker it lies where you stand (shared/fenmist.ts).
    const mist = m.fen || m.mist ? mistSight(m, h.x, h.y, now) : 1;
    // (Cursed in the Deep to be seen sooner: shared/deepmarks.ts.)
    // (No marks sum to 0, so 1 + it is 1: skipped without making an empty list each time.)
    if (d < sight * noticeFor(theme) * mist * (h.sneaking && h.act !== 'roll' ? sneakSight(h) : 1) * (h.marks?.length ? 1 + markSum(h.marks, 'seen') : 1) * seenBy(h) + seenFrom(h) * glowIn(theme)) seen = true;
  }
  // (Always asked: its list is made by the tick's first asking, so skipping it could make it later.)
  const loud = noisy(others, now);
  if (!seen) seen = heardNear(e, loud, now);
  if (!seen) return false;
  // The shout wakes its own pack (sim/packs.ts): the next fight waits its turn.
  for (const o of others) if (o.alert === false && samePack(o, e) && Math.hypot(o.x - e.x, o.y - e.y) < ALERT.shout * hearing(m)) o.alert = true;
  e.alert = true;
  e.cooldown = Math.max(e.cooldown, 0.6);
  ev.push({ k: 'spotted', x: e.x, y: e.y });
  return true;
}

/** Is a fight near enough to hear? Each axis is tested first against the farthest hearing: Math.hypot is never less than either. */
const PACK_A = { pack: 0 }, PACK_B = { pack: 1 };
function heardNear(e: Enemy, list: Enemy[], now: number): boolean {
  const ex = e.x, ey = e.y, far = Math.max(hearFrom(PACK_A, PACK_A), hearFrom(PACK_A, PACK_B));
  for (const o of list) {
    const dx = o.x - ex, dy = o.y - ey;
    if (dx >= far || -dx >= far || dy >= far || -dy >= far) continue;
    const r = hearFrom(e, o);
    if (o !== e && o.alert && (isDead(o) || o.hitAt > now - 0.2) && Math.hypot(dx, dy) < r) return true;
  }
  return false;
}

/**
 * Who could be heard: in a crowd (a big map), the goblins that are fighting, hurt this moment or lying
 * dead, found once a tick rather than once for every goblin at rest; a room's few are just all checked.
 */
let heard: { list: Enemy[]; now: number; out: Enemy[] } | null = null;
function noisy(others: Enemy[], now: number): Enemy[] {
  if (others.length <= 80) return others;
  if (heard?.list !== others || heard.now !== now) heard = { list: others, now, out: others.filter((o) => o.alert && (isDead(o) || o.hitAt > now - 0.2)) };
  return heard.out;
}

/** At rest: a few steps here and there about where it was put, turning to look. */
function wander(e: Enemy, rng: Rng, now: number, dt: number): void {
  const k = Math.floor(now / 2.2 + e.id * 0.37);
  if (Math.sin(k * 12.9898 + e.id * 78.233) > ALERT.wander - 1.4) {
    const a = Math.sin(k * 3.7 + e.id) * Math.PI, hx = e.home.x - e.x, hy = e.home.y - e.y, hd = Math.hypot(hx, hy);
    // Well off its patch (knocked or lured away): back home. At the patch's edge and meaning to go further out: it
    // stands and looks that way. (It used to turn for home the tick it crossed the edge and back out the next, a step
    // each way with its facing flipping every tick: Kyle, "goblins just sort of glitch out while walking", 2026-11-23.)
    const far = hd > 2.2, out = !far && hd > 1.5 && Math.cos(a) * hx + Math.sin(a) * hy < 0;
    const mx = far ? hx : Math.cos(a), my = far ? hy : Math.sin(a), ml = Math.hypot(mx, my) || 1;
    e.fx = mx / ml;
    e.fy = my / ml;
    if (!out) walk(e, mx, my, ALERT.wanderSpeed, dt);
  }
  void rng;
}

export function walk(e: Enemy, mx: number, my: number, k: number, dt: number): void {
  // Held on iced shallows (sim/ice.ts).
  const ml = Math.hypot(mx, my) || 1, wade = wadeAt(e.x, e.y) * (e.onIce ? ICE.held : 1);
  e.x += (mx / ml) * k * wade * dt;
  e.y += (my / ml) * k * wade * dt;
  e.moving = true;
  collide(e, e.radius);
}

