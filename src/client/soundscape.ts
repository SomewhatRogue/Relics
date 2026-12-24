/**
 * What you hear: each event's sound (by the kit that made it and what it landed on), goblins talking
 * as they come, fires crackling, doors, and the music for where you are and how bad it's getting.
 */
import { bossSound } from './fxboss';
import { listenSound } from './fxlisten';
import { leechSound } from './fxleech';
import { streamSound } from './streamsound';
import { burst, chestSound } from './sfx';
import { mageTapSound } from './magesfx';
import { spellSound } from './spellsound';
import { iceSound } from './icesound';
import { isDead } from '../sim/damage';
import { asleep } from './foes';
import type { ArenaRoom } from '../sim/room';
import type { FightEvent, Hero } from '../sim/types';
import type { Game } from './game';
import type { Music } from './music';
import { SCORES, type Area } from './scores';
import { sfx } from './sfx';
import { playSfx } from './sfxplay';
import { sfxTown } from './sfxtown';
import { rats } from './rats';
import { SKILL_SOUNDS } from './fxskills';
import { DRUMMER } from '../shared/tuning';
import { butcher, goblin } from './voices';
import { spiderSounds } from './spidersfx';
import { foeSound } from './foesounds';
import { carries, openSound } from './openfoesounds';
import { isSpiderKind } from '../shared/spiders';
import { blockSound, chargedSound, hitSound, shotSound, swingSound, woodSounds } from './weaponsfx';
import { cueAt } from './waycues';
import { muffledCry } from './kindlecue';
import { eventSample } from './sfxevents';
import { worldSound } from './worldsound';
import { chalkSound } from './chalkfx';
import { heroVoices, primeHeroes } from './voiceplay';

/** How far off a fight can still be heard, in tiles: a little past a screen. */
const EARSHOT = 16;

type AnyFx = Record<string, ((...a: unknown[]) => void) | undefined>;

export class Soundscape {
  private yelpAt = 0;
  private chatterAt = 3;
  private gnawAt = 0;
  private crackleAt = 0;
  private beatAt = 0;
  private wayBeat = 0;
  private cryAt = 0;
  private skitterAt = 0;
  private wasInside: unknown = null;

  /** A tune asked of the bard (played while you're out in the square). */
  private tune: { area: Area; name: string } | null = null;

  constructor(private music: Music) {
    addEventListener('relic:tune', (e) => (this.tune = (e as CustomEvent).detail));
    // Rats scattering from the blood (rats.ts): a squeak and a patter.
    rats.onScatter = (n, dist) => sfxTown.rats(n, dist);
  }

  /** The hero nearest a spot (who swung, shot or blocked). */
  private heroAt(room: ArenaRoom, x: number, y: number): Hero | undefined {
    let best: Hero | undefined, bd = 1.5;
    for (const h of room.heroes) {
      const d = Math.hypot(h.x - x, h.y - y);
      if (d < bd) (bd = d), (best = h);
    }
    return best;
  }

  /** The player's hero, to leave out what happens far off on a big map (set each frame in the ambient pass). */
  private me: Hero | undefined;

  event(ev: FightEvent, room: ArenaRoom, now: number): void {
    // Out of earshot: a fight two screens away on a big map makes no sound here.
    // (In the valley a horn, and a spear runner's hiss as he lowers his spear, carry further: openfoesounds.ts.)
    const at = ev as { x?: number; y?: number }, me = this.me, vale = !!room.map.vale, d = me && typeof at.x === 'number' && typeof at.y === 'number' ? Math.hypot(at.x - me.x, at.y - me.y) : 0;
    if (d > Math.max(EARSHOT, vale ? carries(ev) : 0)) return;
    if (vale && openSound(ev, d)) return;
    // The heroes' own voices, over whatever the event sounds like (herovoice.ts).
    heroVoices.event(ev, room.heroes, now);
    // A Mage's quick cast: its flick, and its element as it lands (laid over the kit's own: magesfx.ts).
    mageTapSound(ev, room);
    // A recording of its own where the list gives one (sfxevents.ts); else the usual sound below.
    if (eventSample(ev)) return;
    if (listenSound(ev) || leechSound(ev) || foeSound(ev) || chalkSound(ev) || bossSound(ev)) return;
    if (ev.k === 'swing') return swingSound(ev.src, ev.heavy);
    if (ev.k === 'chest') return chestSound(ev.state, ev.tier);
    // The poisoner's: the blowpipe's puff, a skewer's wet stab, a goblin retching (the spiders' own wet sounds).
    // (The dart: a short little puff of air, Kyle 2026-11-23; it was a goblin's blowpipe and a spider's hiss.)
    if (ev.k === 'shoot' && ev.kind === 'dart') return dartPuff();
    if (ev.k === 'skewer') return spiderSounds.wetbite();
    // The claws' RUPTURE: the wet stab and a splat as the stacks burst.
    if (ev.k === 'rupture') return spiderSounds.wetbite(), spiderSounds.splat();
    if (ev.k === 'puke') return spiderSounds.spit(), spiderSounds.splat();
    // A goblin into deep water, going under, or taken (sim/drown.ts).
    if (ev.k === 'splash') return ev.fish ? (spiderSounds.splat(), sfx.death('burst')) : spiderSounds.splat();
    // The Warrior's: the shield's thump, the shockwave, the pin.
    if (ev.k === 'shieldbash') return sfx.block(), sfx.bodyhit();
    if (ev.k === 'quake') return sfx.slam(), sfx.rumble();
    // The leap: up with a whoosh, down with the stamp's thud.
    if (ev.k === 'leapup') return sfx.swing();
    if (ev.k === 'leapdown') return sfx.slam(), sfx.bodyhit();
    if (ev.k === 'pin') return sfx.javstick();
    // Techniques (sim/tech*.ts): bursts, a shoulder's thump, iron feet, slipping away, coins, a quick nock, help up, judgement.
    if (ev.k === 'slamburst' || ev.k === 'shoulder') return sfx.bodyhit();
    if (ev.k === 'ironfeet') return sfx.block();
    if (ev.k === 'slipaway') return sfx.channeled();
    if (ev.k === 'cutpurse') return sfx.gold();
    if (ev.k === 'quicknock') return sfx.latch();
    if (ev.k === 'judged') return sfx.smite();
    if (ev.k === 'mending' || ev.k === 'sanctstep' || ev.k === 'risen') return sfx.blessed();
    // The movement ladder and the Mage's techniques (sim/ladder*.ts, taunt.ts, techmage.ts).
    // The streak (sim/streak.ts), your own only: a step up rings, a break cracks.
    if (ev.k === 'streak') return void (ev.id === 'me' && sfx.blessed());
    if (ev.k === 'streakbreak') return void (ev.id === 'me' && sfx.wardbreak());
    if (ev.k === 'landing' || ev.k === 'braced') return sfx.bodyhit();
    if (ev.k === 'airshot' || ev.k === 'twinsnare') return sfx.latch();
    if (ev.k === 'blinkthrough' || ev.k === 'recall' || ev.k === 'halfblink' || ev.k === 'spellthief') return sfx.channeled();
    if (ev.k === 'caltrops' && ev.r) return sfx.gold();
    if (ev.k === 'legstab') return sfx.backstab();
    // The claws' pounce (sim/claws.ts): a spring.
    if (ev.k === 'pounce') return sfx.swing();
    if (ev.k === 'blockmend' || ev.k === 'coverfor') return sfx.blessed();
    if (ev.k === 'taunt') return sfx.rally();
    if (ev.k === 'ironstance') return sfx.wardbreak();
    // Each class's own button (shared/signs.ts): a MARK set, a MEND given; Hew struck; a smoke bomb thrown.
    if (ev.k === 'hunted') return sfx.latch(), sfx.perfect();
    if (ev.k === 'mended') return sfx.heal(), sfx.blessed();
    if (ev.k === 'hewshot') return sfx.bodyhit();
    if (ev.k === 'smokebomb') return sfx.latch();
    // The Ranger's: a blinding arrow's flash, a clean hit, the crossbow's ratchet and its glint, a glinted bolt through a line.
    if (ev.k === 'blinded') return sfx.perfect(), sfx.flare();
    if (ev.k === 'trueshot') return sfx.perfect();
    if (ev.k === 'wind') return sfx.latch();
    if (ev.k === 'loaded') return sfx.latch(), sfx.block();
    if (ev.k === 'glint') return sfx.latch(), sfx.perfect();
    if (ev.k === 'boltline') return sfx.javstick();
    // The Mage's: magic spent hums, a fizzle is a dud, a broken blow rings, a slash whooshes in its
    // element; the spellblade's shield rings off a hit, breaks, and hums back on a dodge through a blow; a held spell and GRASP have their own (spellsound.ts).
    if (ev.k === 'magic') return sfx.channeled();
    if (ev.k === 'fizzle' || ev.k === 'early') return sfx.wallhit();
    if (ev.k === 'interrupt') return sfx.perfect(), sfx.shock();
    if (ev.k === 'manaward') return sfx.warded();
    if (ev.k === 'manabreak') return sfx.wardbreak();
    if (ev.k === 'manaup') return sfx.channeled();
    if (ev.k === 'slash') return ev.el === 'frost' ? sfx.chill() : ev.el === 'storm' ? sfx.shock() : sfx.ignite();
    if (iceSound(ev)) return;
    if (worldSound(ev)) return;
    if (spellSound(ev)) return;
    // The Cleric's: a shield given hums and blessed, takes a blow with a ward's ring, goes with a break; the
    // perfect smite booms, coals burst warm or flare, the chain clangs on a wall, the flail's stun rings.
    if (ev.k === 'holyshield') return sfx.ward();
    if (ev.k === 'shieldsoak') return sfx.warded();
    if (ev.k === 'shieldgone') return sfx.wardbreak();
    if (ev.k === 'holysmite') return sfx.smite(), sfx.blessed();
    // The smite coming down: the struck light, with a low crack of thunder under it (no prayer: herovoice.ts).
    if (ev.k === 'smite') return sfx.smite(), void playSfx('thunder_strike', { vol: 0.45, rate: 1.15 });
    if (ev.k === 'coalburst') return sfx.heal();
    if (ev.k === 'coalflare') return sfx.flare(), sfx.ignite();
    if (ev.k === 'snag') return sfx.wallhit(), sfx.block();
    if (ev.k === 'flailstun') return sfx.perfect(), sfx.stunned();
    if (ev.k === 'shoot') return shotSound(ev.kind, this.heroAt(room, ev.x, ev.y)?.weapon);
    if (ev.k === 'charged') return chargedSound(this.heroAt(room, ev.x, ev.y)?.weapon ?? '');
    // A shot stopped on a shield-bearer's board: the dull thunk of wood.
    if (ev.k === 'deflect') return blockSound('board');
    // The board knocked aside: the thunk, and the crack of it going wide.
    if (ev.k === 'boardout') return blockSound('board'), sfx.wardbreak();
    if (ev.k === 'block') return blockSound(this.heroAt(room, ev.x, ev.y)?.weapon ?? '');
    // Someone you freed, hurt by the party, cries out (a burn's tick doesn't).
    if (ev.k === 'survivorhit') return ev.tick ? undefined : sfx.hurt();
    if (ev.k === 'hatch' || ev.k === 'splat' || ev.k === 'weak' || ev.k === 'resist') return spiderSounds[ev.k]();
    if (ev.k === 'hit') {
      if (ev.tick) return;
      if (ev.on === 'hero' && (ev.src === 'pounce' || ev.src === 'bite' || ev.src === 'spit')) return spiderSounds.wetbite(), sfx.hurt();
      if (ev.on === 'hero') return sfx.hurt();
      if (ev.backstab) sfx.backstab();
      // A blow taken on a board: the thunk of wood, not flesh.
      else if (ev.boarded) blockSound('board');
      else hitSound(ev.src, ev.heavy, !!ev.big);
      // The one hit cries out (not every scratch).
      if (now - this.yelpAt > 0.22) {
        this.yelpAt = now;
        const e = room.enemies.find((x) => Math.abs(x.x - ev.x) < 0.01 && Math.abs(x.y - ev.y) < 0.01);
        if (e && !isDead(e)) e.kind === 'butcher' ? butcher.grunt() : e.kind === 'scrapper' && goblin.yelp(e.id);
      }
      return;
    }
    if (ev.k === 'death') {
      sfx.death(ev.how);
      if (ev.kind === 'butcher') return butcher.groan();
      if (ev.kind === 'scrapper') {
        const e = room.enemies.find((x) => Math.abs(x.x - ev.x) < 0.01 && Math.abs(x.y - ev.y) < 0.01);
        if (ev.how !== 'burst' && ev.how !== 'shatter') goblin.shriek(e?.id ?? 1);
      }
      return;
    }
    if (ev.k === 'windup') {
      if (ev.kind === 'pounce' || ev.kind === 'bite') return spiderSounds.hiss();
      if (ev.kind === 'spit') return spiderSounds.spit();
      if (ev.kind === 'stab') return goblin.hiss();
      if (ev.kind === 'shot') return goblin.draw();
      if (ev.kind === 'hex') return goblin.chant(Math.round(ev.x * 7 + ev.y * 3));
      // Only a butcher roars (Kyle, 2026-11-08: the shield goblins "roar weirdly"); any other goblin's big
      // wind-up is its own low hiss.
      if (ev.kind === 'cleave' || ev.kind === 'slam' || ev.kind === 'charge') {
        const e = room.enemies.find((x) => Math.abs(x.x - ev.x) < 0.01 && Math.abs(x.y - ev.y) < 0.01);
        return !e || e.kind === 'butcher' || e.boss ? butcher.roar(ev.kind !== 'cleave') : goblin.hiss();
      }
      return;
    }
    if (ev.k === 'impact') return ev.kind === 'slam' ? sfx.boom() : ev.kind === 'hex' ? goblin.hexBurst() : undefined;
    if (ev.k === 'chop' || ev.k === 'blaze' || ev.k === 'collapse') return woodSounds[ev.k]();
    // A blow a prop held: a cage's bars ring, wood thuds. A false prisoner tearing open (its goblins cackle: 'spotted').
    if (ev.k === 'prophit') return ev.kind === 'cage' ? (blockSound('sword'), woodSounds.chop()) : woodSounds.chop();
    if (ev.k === 'torn') return sfx.death('burst'), spiderSounds.splat();
    if (ev.k === 'rafter') return woodSounds.collapse();
    if (ev.k === 'housefall') return woodSounds.collapse(), sfx.boom();
    if (ev.k === 'denspawn') return goblin.screech();
    if (ev.k === 'flushed') return goblin.screech();
    if (ev.k === 'charred') return woodSounds.chop();
    if (ev.k === 'bellow') return butcher.roar(true), butcher.roar(true), sfx.boom();
    if (ev.k === 'spotted') {
      const e = room.enemies.find((x) => Math.abs(x.x - ev.x) < 0.01 && Math.abs(x.y - ev.y) < 0.01);
      if (e && isSpiderKind(e.kind)) return spiderSounds.hiss();
      return e?.kind === 'butcher' ? butcher.roar(false) : goblin.cackle(e?.id ?? 1);
    }
    (sfx as unknown as AnyFx)[SKILL_SOUNDS[ev.k] ?? ev.k]?.();
  }

  /** Every frame: doors, goblin chatter, fire, and the music. */
  frame(g: Game, now: number): void {
    const room = g.room, me = g.hero;
    this.me = me;
    heroVoices.setMe(me.id);
    primeHeroes(room.heroes);
    // A wand's storm stream crackles on while it's on (streamsound.ts).
    streamSound(room, me, now);
    if (g.outside !== this.wasInside) {
      if (g.outside || this.wasInside) woodSounds.door();
      this.wasInside = g.outside;
    }
    // Goblins at the dead, close by: wet chewing, tearing.
    const eating = room.enemies.find((e) => !isDead(e) && e.feeding && e.alert === false && !asleep(room.map, e) && Math.hypot(e.x - me.x, e.y - me.y) < 8);
    if (eating && now > this.gnawAt) (sfx.gnaw(1 - Math.hypot(eating.x - me.x, eating.y - me.y) / 8), (this.gnawAt = now + 0.9 + Math.random() * 1.1));
    // A drummer beating, louder the closer you are, in time with its ripple (room time).
    const beat = Math.floor(room.time / DRUMMER.beat);
    if (beat !== this.beatAt) {
      this.beatAt = beat;
      let near = 0;
      for (const e of room.enemies) if (e.drumming && !isDead(e)) near = Math.max(near, 1 - Math.hypot(e.x - me.x, e.y - me.y) / 14);
      goblin.drum(near, beat % 2 === 1);
    }
    // What you hear of a fork's ways as you come near (waycues.ts draws the rest): drums, someone crying out.
    for (const r of room.map.roads ?? []) {
      if (!r.way || (r.way !== 'drums' && r.way !== 'cries')) continue;
      const q = cueAt(r, room.map), near = 1 - Math.hypot(q.x - me.x, q.y - me.y) / 16;
      if (near <= 0) continue;
      if (r.way === 'drums' && beat !== this.wayBeat) (this.wayBeat = beat), goblin.drum(near * 0.7, beat % 2 === 1);
      if (r.way === 'cries' && now > this.cryAt) (this.cryAt = now + 3.5 + Math.random() * 3), muffledCry(900, 0.25 + near * 0.5);
    }
    // Spiders on the move close by: the dry patter of their legs.
    let legs = 0;
    for (const e of room.enemies) if (e.kind === 'spider' && e.moving && !isDead(e)) legs = Math.max(legs, 1 - Math.hypot(e.x - me.x, e.y - me.y) / 9);
    if (legs > 0 && now > this.skitterAt) (spiderSounds.skitter(legs), (this.skitterAt = now + 0.22 + Math.random() * 0.3));
    // Goblins coming for you talk among themselves now and then.
    const coming = room.enemies.filter((e) => !isDead(e) && e.alert !== false && e.kind === 'scrapper' && (e.act === 'chase' || e.act === 'attack') && Math.hypot(e.x - me.x, e.y - me.y) < 9);
    if (coming.length && now > this.chatterAt) {
      const e = coming[Math.floor(Math.random() * coming.length)];
      Math.random() < 0.25 ? goblin.cackle(e.id) : goblin.chatter(e.id);
      // Toned down (Kyle, 2026-11-06): a line every 4 to 9 s, not every 2 to 6.
      this.chatterAt = now + 4 + Math.random() * 5 / Math.min(3, coming.length);
    }
    // A building on fire crackles, louder the closer you are.
    let near = 0;
    for (const b of room.map.blocks) if (((b.burning ?? -1) >= 0 || b.fate === 'burning') && !b.ruined) near = Math.max(near, 1 - Math.hypot(b.x + b.w / 2 - me.x, b.y + b.h / 2 - me.y) / 12);
    // Inside a house on fire, the whole room crackles.
    if (room.map.blaze && !room.blaze?.fallen) near = Math.max(near, 0.7);
    if (near > 0 && now > this.crackleAt) (woodSounds.crackle(near), (this.crackleAt = now + 0.25 + Math.random() * 0.35));
    // The music: where you are, how bad it is.
    const [area, version] = this.area(g);
    this.music.set(area, version);
    const hunting = room.enemies.filter((e) => !isDead(e) && e.kind !== 'dummy' && e.kind !== 'swingDummy' && (e.act === 'chase' || e.act === 'attack') && Math.hypot(e.x - me.x, e.y - me.y) < 8).length;
    this.music.setDanger(g.mode === 'run' || g.mode === 'wood' ? Math.min(1, hunting / 3) : 0);
    this.music.tick();
  }

  private area(g: Game): [Area, number] {
    const w = g.world;
    if (g.mode !== 'town') this.tune = null;
    if (g.mode === 'yard') return ['yard', w.day];
    // On the wall for the Night Watch: the town's own music still (watchmode.ts).
    if (g.mode === 'watch' || g.mode === 'pastime') return ['town', w.day];
    if (g.mode === 'wood') {
      // The Stoker's own music from the moment it comes up out of the ground (The Butcher Comes).
      const s = g.room.enemies.find((e) => e.name && !isDead(e));
      return s ? ['boss', 0] : ['forest', 3];
    }
    if (g.mode === 'town') {
      if (!g.outside && this.tune) return [this.tune.area, SCORES[this.tune.area].findIndex((sc) => sc.name === this.tune!.name)];
      if (!g.outside) return ['town', w.day];
      return [g.outside.door.door === 'church' ? 'church' : 'inside', w.day + (g.outside.door.door?.length ?? 0)];
    }
    const run = g.run!, boss = g.fightRoom.enemies.find((e) => e.name && !isDead(e));
    // The boss's music once it's close or the fight with it has begun.
    if (boss && !g.outside && (boss.hp < boss.maxHp || Math.hypot(boss.x - g.hero.x, boss.y - g.hero.y) < 6)) return ['boss', run.job.seed];
    // New kinds of place borrow a tune till they have their own: the river and marsh the wood's, ruins the village's.
    const k = run.job.place.kind, area = (k === 'river' || k === 'marsh' ? 'forest' : k === 'ruins' ? 'village' : k) as Area;
    return [area, run.job.seed + run.index];
  }
}

/** A dart loosed: a breath through a reed, short and soft (a breathy hiss falling away, a faint pop under it). */
function dartPuff(): void {
  burst('bandpass', 2400, 900, 0.9, 0.16, 0.07);
  burst('lowpass', 520, 220, 0.7, 0.07, 0.045);
}
