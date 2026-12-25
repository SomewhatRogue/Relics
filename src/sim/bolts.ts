/**
 * Shots and thrown things. Arrows stop in the first body (a full longbow draw pierces them all) and
 * stick in walls; crossbow bolts hurl; sparks, orbs and lances are spells. A smite waits over its
 * spot, then falls. The hunter's net opens on the first goblin it reaches. The lodestone is lobbed,
 * lands, takes every goblin near and draws them in, then bursts. A relic's blast throws every goblin
 * as hard whatever it weighs and knocks it down (sim/stuns.ts relicStun), and never touches a friend.
 */
import { rollDmg } from '../shared/dmgrange';
import { shotKeg } from './blast';
import { shotAtDoor } from './doorwall';
import { addPoise } from './poise';
import { HUNGRY_FX } from './hungry';
import { collide } from '../shared/arena';
import { highShot } from './afoot';
import { CRIT, FLINCH, HEIGHT, HERO, LODESTONE, NET, STEALTH, WEAPONS, type Augment, type Swing, type TraitId } from '../shared/tuning';
import { shove } from './bodies';
import { bendShot } from './mark';
import { damage, frozen, isDead, isDummy } from './damage';
import { backstabOf, fromBehind, rogueShot } from './backshot';
import { backstabbed } from './techrogue';
import { fallDmg, sharpBlow } from './rogue';
import { knack } from './gearstats';
import { afflict, shatter, type World } from './elements';
import { shotElement } from './spellbook';
import { fling } from './iceslide';
import { allyHit, players } from './party';
import { merciful } from './mercy';
import { smiteLight } from './holy';
import { rollCrit } from './combat';
import { blastProps, damageProp } from './props';
import { blastBlocks } from './buildings';
import { sparkCatch } from './catching';
import { blastSurvivors, shotSurvivor, survivorIn } from './survivorhits';
import type { Bolt, Enemy, Hero } from './types';
import { hobble, seekShot, spare } from './foundrelics';
import { envenom } from './venom';
import { markShot, perfectStrike, spent } from './rangershots';
import { interrupt, windingUp } from './spells';
import { mayStun, relicStun, stun } from './stuns';
import { boardMult, meetBoard, shieldFaces } from './board';

let nextId = 1;

const base = (h: Hero, kind: Bolt['kind'], el: Augment): Bolt => ({
  id: nextId++, owner: h.id, kind, x: h.x + h.fx * 0.5, y: h.y + h.fy * 0.5, dx: h.fx, dy: h.fy, speed: 0, range: 0, travelled: 0,
  dmg: 0, knock: 0, pierce: false, burst: 0, el, hit: [], stun: 0, traits: [], sx: h.x, sy: h.y, tx: h.x, ty: h.y, t: 0, flight: 0, state: 'fly', life: 0,
});

/** Loose the swing's shot along the hero's facing; `mult` is the hero's damage (blessing, perfect release, tempo). */
export function shoot(h: Hero, s: Swing, el: Augment, mult = 1, traits: TraitId[] = []): Bolt {
  const b: Bolt = { ...base(h, s.shot!, el), traits, speed: s.speed ?? 20, range: s.range, dmg: Math.round(s.dmg * mult), knock: s.knock, pierce: !!s.pierce, burst: s.burst ?? 0, stun: s.stun ?? 0 };
  // A full draw gets through a shield-bearer's board (sim/board.ts). A crossbow is always wound full,
  // so only its glint counts.
  const kit = WEAPONS[h.weapon];
  if (h.heavy && h.power >= 1 && kit && !kit.noCharge && !kit.reloads) b.charged = true;
  // A poisoner's dart: loosed on the white flash, it retches what it hits (sim/venom.ts).
  if (s.venom) b.poison = h.heavy && h.perfect ? 2 : 1;
  // A wand's burst let go on the flash breaks off any blow it lands on (sim/spells.ts); nothing else of it does.
  if (s.interrupts && h.heavy && h.perfect) (b.interrupts = true), (b.breaks = true);
  // The Ranger's: a longbow's perfect arrow blinds, a crossbow bolt runs through a few (a glinted one, all).
  markShot(h, s, b);
  return b;
}

/** A spot `dist` tiles ahead of the hero, kept inside the room. */
function spot(h: Hero, dist: number): { x: number; y: number } {
  const t = { x: h.x + h.fx * dist, y: h.y + h.fy * dist };
  collide(t, 0.2);
  return t;
}

/** A smite marked on its spot; it falls after `delay`. */
export function smite(h: Hero, s: Swing, dist: number, mult = 1, traits: TraitId[] = [], delay = 0.35): Bolt {
  const t = spot(h, dist);
  return { ...base(h, 'smite', ''), traits, x: t.x, y: t.y, tx: t.x, ty: t.y, flight: delay, dmg: Math.round(s.dmg * mult), knock: s.knock, burst: s.burst ?? 1.3, stun: s.stun ?? 1 };
}

export function throwNet(h: Hero, el: Augment): Bolt {
  return { ...base(h, 'net', el), speed: NET.speed, range: NET.range, dmg: NET.dmg, burst: NET.radius };
}

export function lobLodestone(h: Hero, dist: number, el: Augment): Bolt {
  const t = spot(h, dist);
  return { ...base(h, 'lodestone', el), x: h.x, y: h.y, tx: t.x, ty: t.y, flight: LODESTONE.flight, dmg: LODESTONE.dmg, knock: 6, burst: LODESTONE.burst, stun: LODESTONE.stun };
}

/** Everything within the bolt's burst of (x, y) is hit and thrown outward (and stunned, by a smite). */
export function blast(w: World, b: Bolt, x: number, y: number): void {
  w.ev.push(b.kind === 'smite' ? { k: 'smite', x, y } : { k: 'burst', x, y, r: b.burst, el: b.el });
  blastProps(x, y, b.burst, b.dmg, b.knock, w);
  blastBlocks(w, x, y, b.burst, b.dmg, b.el, b.potion === 'oil');
  // A relic's blast spares the freed and every friend (they're told so).
  if (b.kind !== 'smite' && !b.relic) blastSurvivors(w, x, y, b.burst, b.dmg, b.owner, b.el);
  const hero = w.heroes.find((h) => h.id === b.owner);
  for (const e of w.enemies) {
    const d = Math.hypot(e.x - x, e.y - y);
    if (isDead(e) || e.act === 'carried' || d > b.burst + e.radius) continue;
    // Set off in front of a shield-bearer's board, the burst breaks on it (sim/board.ts); on top of it or behind, it lands.
    if (d > 0.3 && shieldFaces(e, x - e.x, y - e.y, w.now)) {
      w.ev.push({ k: 'deflect', x: e.x, y: e.y });
      continue;
    }
    const wasFrozen = frozen(e, w.now), winding = !!b.interrupts && windingUp(e);
    e.lastBy = b.owner;
    if (damage(e, Math.round(b.dmg * (hero && !b.potion && !b.relic ? rollDmg(hero) : 1) * (b.hz === undefined ? 1 : highShot(b, e))), w.now, w.ev, { heavy: true, flinch: 0.5, mult: true, brutal: b.traits.includes('brutal'), how: 'burst', dx: e.x - x, dy: e.y - y, src: b.kind, el: b.el, charged: b.charged })) continue;
    // A smite on a frozen small one sends it skidding off from where it fell (sim/iceslide.ts).
    if (wasFrozen && b.kind === 'smite' && fling(e, b.owner, d > 0.05 ? e.x - x : b.dx, d > 0.05 ? e.y - y : b.dy, true, w.now, w.ev)) continue;
    // A relic's blast throws a butcher as far as a scrapper (one that can't be moved stays put).
    const heft = b.relic && Number.isFinite(e.weight) ? 1 : e.weight;
    if (e.act !== 'pinned') shove(e, d > 0.05 ? (e.x - x) / d : b.dx, d > 0.05 ? (e.y - y) / d : b.dy, b.knock, heft);
    interrupt(e, winding, !!b.breaks, b.owner, w.now, w.ev);
    if (b.relic && b.stun && e.act !== 'pinned' && !isDummy(e)) relicStun(e, w.now, b.stun, w.ev);
    else if (b.stun && e.act !== 'pinned') stun(e, b.owner, w.now, b.stun, w.ev);
    if (wasFrozen && b.knock >= 8) shatter(e, w.now, w.ev);
    else shotElement(w, b, e);
  }
  // Your own side caught in it (a holy smite spares them, and its light mends them: sim/holy.ts; a Cleric's harms no friend).
  if (b.relic) return spare(w, null, (h) => Math.hypot(h.x - x, h.y - y) <= b.burst + HERO.radius);
  if (b.kind === 'smite') return smiteLight(w, b, x, y);
  if (players(w.heroes).length > 1 && !merciful(w.heroes, b.owner))
    for (const h of w.heroes) if (Math.hypot(h.x - x, h.y - y) <= b.burst + HERO.radius) allyHit(b.owner, h, b.dmg, w.ev, h.x - x, h.y - y);
}

/** The net opens: small goblins in it are snared flat, big ones slowed. */
function openNet(w: World, b: Bolt): void {
  w.ev.push({ k: 'net', x: b.x, y: b.y });
  for (const e of w.enemies) {
    if (isDead(e) || e.act === 'carried' || Math.hypot(e.x - b.x, e.y - b.y) > b.burst + e.radius) continue;
    if (damage(e, b.dmg, w.now, w.ev, { src: b.kind, el: b.el })) continue;
    // (A small one netted flat is a stun, so not twice running from the same hero: sim/stuns.ts.)
    if (e.weight <= 1 && !mayStun(e, b.owner, w.now, w.ev)) continue;
    e.snareUntil = w.now + NET.snare;
    e.kvx = e.kvy = 0;
    if (e.act === 'attack' && e.weight <= 1) Object.assign(e, { attack: null, act: 'chase', actT: 0 });
    w.ev.push({ k: 'snared', x: e.x, y: e.y });
    shotElement(w, b, e);
  }
}

/** A shot lands on `e`; false if a shield-bearer's board stopped it dead (the shot is spent). */
function strike(w: World, b: Bolt, e: Enemy): boolean {
  const wasFrozen = frozen(e, w.now), winding = !!b.interrupts && windingUp(e);
  e.lastBy = b.owner;
  // Into a shield-bearer's board: a plain shot stops dead, a full draw or a perfect one gets through for a
  // quarter and knocks the board aside (sim/board.ts).
  const board = meetBoard(e, b, w.now, w.ev);
  if (board === 'blocked' && boardMult(board) <= 0) return w.ev.push({ k: 'deflect', x: e.x, y: e.y }), false;
  const by = w.heroes.find((h) => h.id === b.owner), crit = !!by && (!!b.blind || rollCrit(by));
  // A Rogue's bolt or knife in a goblin's back is a backstab too, at that weapon's rate.
  // (THROUGH THE LEGS: the next hit after dashing through a goblin's legs is a backstab: sim/ladderrogue.ts.)
  const back = !!by && rogueShot(b) && WEAPONS[by.weapon].cls === 'ROGUE' && !isDummy(e) && fromBehind(e, b.dx, b.dy, by);
  // Loosed by a Rogue nobody could see (sim/unseen.ts): an ambush, or a backstab, whichever is the harder, and it reels.
  const amb = !!b.out && !!by && !isDummy(e), rear = Math.max(back && by ? backstabOf(by) : 1, amb ? STEALTH.ambush * (1 + knack(by, 'ambush')) : 0) * (amb ? sharpBlow(by, true, w.now) : 1);
  if (amb) b.out = undefined;
  // A boss of the kit: a shot into a shut door cuts its straps; a perfect, a full draw or one in its back fills its POISE (sim/doorwall.ts, poise.ts).
  if (e.boss) bossShot(e, b, back, w);
  // (A dart doesn't flinch what it hits, small or big: it poisons, it never staggers one out of a blow. Kyle, 2026-11-23.)
  const dead = damage(e, Math.round(b.dmg * rear * (crit ? CRIT : 1) * (by ? rollDmg(by) : 1) * boardMult(board) * highShot(b, e)), w.now, w.ev, { heavy: b.knock >= 8 || crit, crit, flinch: b.kind === 'dart' ? 0 : FLINCH, mult: true, brutal: b.traits.includes('brutal'), dx: b.dx, dy: b.dy, src: b.kind, el: b.el, backstab: back, charged: b.charged });
  // (A board tuned to let a little of a plain shot by still stops it there.)
  if (board === 'blocked') w.ev.push({ k: 'deflect', x: e.x, y: e.y });
  // A Rogue's techniques on a backstab (sim/techrogue.ts).
  else if (back && by) backstabbed(by, e, w);
  perfectStrike(b, e, w.now, w.ev);
  // A shot into a Kegman lights its keg (sim/blast.ts), killed by it or not.
  if (board !== 'blocked') shotKeg(e, w.now, w.ev);
  if (dead || board === 'blocked') return board !== 'blocked';
  if (e.act !== 'pinned') shove(e, b.dx, b.dy, b.knock, e.weight);
  if (amb) stun(e, b.owner, w.now, STEALTH.reel, w.ev);
  interrupt(e, winding, !!b.breaks, b.owner, w.now, w.ev);
  if (b.hobble) hobble(e, w);
  if (b.poison) envenom(e, b.poison === 2, b.owner, w.now, w.ev);
  // A bolt that dazes stuns where it stands (never a butcher).
  if (b.stun && e.kind !== 'butcher' && e.act !== 'pinned') stun(e, b.owner, w.now, b.stun, w.ev);
  if (wasFrozen && b.knock >= 8) shatter(e, w.now, w.ev);
  else shotElement(w, b, e);
  if (b.chain) for (const o of w.enemies) {
    if (o === e || isDead(o) || Math.hypot(o.x - e.x, o.y - e.y) > HUNGRY_FX.chain) continue;
    o.lastBy = b.owner;
    damage(o, Math.round(b.dmg * HUNGRY_FX.chainDmg), w.now, w.ev, { src: b.kind, el: b.el });
  }
  return true;
}

/** Advance one bolt a tick; false when it is gone. */
export function stepBolt(b: Bolt, w: World, dt: number): boolean {
  if (b.state === 'stuck') return (b.life -= dt) > 0;
  if (b.state === 'well') return pull(b, w, dt);
  if (b.kind === 'smite') {
    if ((b.t += dt) < b.flight) return true;
    blast(w, b, b.x, b.y);
    return false;
  }
  if (b.kind === 'lodestone' || b.kind === 'bomb') {
    b.t += dt;
    const k = Math.min(1, b.t / b.flight);
    b.x = b.sx + (b.tx - b.sx) * k;
    b.y = b.sy + (b.ty - b.sy) * k;
    if (k < 1) return true;
    if (b.kind === 'bomb') return blast(w, b, b.x, b.y), false;
    b.state = 'well';
    b.life = LODESTONE.time;
    w.ev.push({ k: 'well', x: b.x, y: b.y });
    return true;
  }
  // A Ranger's arrow or bolt bends a little toward their MARK (sim/mark.ts); a wind-up bow's flies at its goblin.
  if (b.seek) seekShot(b, w.enemies);
  else bendShot(b, w.enemies, w.now, dt);
  // (The long draw's flies twice as fast: in twice the steps, so it never steps over anyone.)
  const steps = b.far ? 8 : 4, d = (b.speed * dt) / steps;
  for (let s = 0; s < steps; s++) {
    const want = { x: b.x + b.dx * d, y: b.y + b.dy * d }, p = { ...want };
    collide(p, 0.05);
    b.x = p.x;
    b.y = p.y;
    b.travelled += d;
    if (Math.hypot(p.x - want.x, p.y - want.y) > 1e-4) return end(b, w, true);
    // Barrels and tables stop shots (and take them).
    const prop = w.props.find((q) => !q.broken && !q.lifted && !q.fallen && Math.hypot(q.x - b.x, q.y - b.y) <= q.radius + 0.1);
    if (prop) {
      if (b.kind === 'net') return openNet(w, b), false;
      if (b.burst) return blast(w, b, b.x, b.y), false;
      shove(prop, b.dx, b.dy, b.knock, prop.weight);
      damageProp(prop, b.dmg, w, b.dx, b.dy);
      return end(b, w, true);
    }
    for (const e of w.enemies) {
      if (isDead(e) || e.act === 'carried' || b.hit.includes(e.id)) continue;
      if (Math.hypot(e.x - b.x, e.y - b.y) > e.radius + (b.kind === 'orb' || b.kind === 'net' ? 0.3 : 0.14)) continue;
      // Loosed up at someone on a height: each level is more to cover, and from too far it falls short (sim/highrange.ts).
      if (b.hz !== undefined && (e.z ?? 0) > b.hz && b.travelled + HEIGHT.reach * ((e.z ?? 0) - b.hz) > b.range) {
        b.hit.push(e.id), w.ev.push({ k: 'short', x: e.x, y: e.y });
        continue;
      }
      if (b.kind === 'net') return openNet(w, b), false;
      if (b.burst) return blast(w, b, b.x, b.y), false;
      b.hit.push(e.id);
      if (b.fall) b.dmg = fallDmg(b);
      if (!strike(w, b, e) || spent(b)) return false;
    }
    // A teammate in the way takes it (not the one who loosed it, and not a net).
    // (A Cleric's shots pass by friends and the freed: sim/mercy.ts.)
    const mercy = merciful(w.heroes, b.owner);
    const ally = b.kind === 'net' || b.relic || mercy || players(w.heroes).length < 2 ? undefined : w.heroes.find((h) => h.id !== b.owner && h.id !== 'squire' && h.act !== 'down' && h.act !== 'roll' && !b.hitHeroes?.includes(h.id) && Math.hypot(h.x - b.x, h.y - b.y) <= HERO.radius + 0.1);
    if (ally) {
      if (b.burst) return blast(w, b, b.x, b.y), false;
      (b.hitHeroes ??= []).push(ally.id);
      allyHit(b.owner, ally, b.dmg, w.ev, b.dx, b.dy);
      if (!b.pierce) return false;
    }
    // Someone freed in the way takes it too (solo as well: they're no fighters).
    const sv = b.kind === 'net' || b.relic || mercy ? undefined : survivorIn(w, b);
    if (sv) {
      if (b.burst) return blast(w, b, b.x, b.y), false;
      shotSurvivor(w, b, sv);
      if (!b.pierce) return false;
    }
    if (b.travelled >= b.range) return end(b, w, false);
  }
  return true;
}

/** The landed lodestone takes every goblin in reach, whatever it weighs: held helpless and drawn in
 *  at a steady pace (none slips out), then it bursts and knocks them all down. */
function pull(b: Bolt, w: World, dt: number): boolean {
  b.life -= dt;
  for (const e of w.enemies) {
    if (isDead(e) || isDummy(e) || e.act === 'carried' || e.act === 'pinned' || !isFinite(e.weight)) continue;
    const dx = b.x - e.x, dy = b.y - e.y, d = Math.hypot(dx, dy);
    if (d > LODESTONE.radius + e.radius) continue;
    // Taken: its turn is the stone's until the burst (once each; the burst knocks it down after).
    if (!b.hit.includes(e.id)) b.hit.push(e.id), (e.lastBy = b.owner), relicStun(e, w.now, b.life + 0.1, w.ev, 'stunned', true);
    if (d < 0.35) continue;
    const step = Math.min(d - 0.3, LODESTONE.draw * dt);
    e.x += (dx / d) * step;
    e.y += (dy / d) * step;
    collide(e, e.radius);
  }
  if (b.life > 0) return true;
  blast(w, b, b.x, b.y);
  return false;
}

/** A wall or the end of its flight: bursts burst, nets open, arrows and bolts stick, spells fizzle. */
function end(b: Bolt, w: World, wall: boolean): boolean {
  if (b.kind === 'net') return openNet(w, b), false;
  if (b.burst) return blast(w, b, b.x, b.y), false;
  // A fire shot that strikes a wooden wall throws sparks: now and then a house catches (sim/catching.ts).
  if (wall && b.el === 'fire') sparkCatch(b.x, b.y, w);
  if (b.kind !== 'arrow' && b.kind !== 'bolt' && b.kind !== 'knife' && b.kind !== 'dart') return false;
  b.state = 'stuck';
  b.life = wall ? 2.5 : 1.5;
  return true;
}

/** A shot at a boss: its door's straps, then what in it fills POISE (the door itself is judged in damage()). */
function bossShot(e: Enemy, b: Bolt, back: boolean, w: World): void {
  shotAtDoor(e, b, w.now, w.ev);
  if (b.perfect) addPoise(e, 'perfect', w.now, w.ev);
  else if (b.charged) addPoise(e, 'charged', w.now, w.ev);
  if (back) addPoise(e, 'backstab', w.now, w.ev);
}
