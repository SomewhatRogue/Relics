/**
 * The class skills a trainer teaches beyond the first (2026-11-02, Kyle: "think of 3 per class").
 * Every number the room judges and the screen draws for them lives here. Each sits beside the class's
 * first skill at a like cooldown; a hero carries one and changes it at the trainer.
 */

/** In town the skills that only carry you (the Warrior's charge and leap) are ready again this soon, so a class with
 *  no dodge gets about as freely as one with a dash (Kyle, 2026-12-08: "unlimited dashes / teleports / etc in town"). */
export const TOWN_MOVES: { skills: string[]; wait: number } = { skills: ['bash', 'horn'], wait: 0.6 };

/** The Warrior's COUNTER stance (sim/counter.ts; in the Shield Stamp's place, its id 'stamp' kept for saves; the words
 *  are placeholders). After `windup` the shield is planted for up to `hold` s: you can't move, and the first blow
 *  from the front half (`arc` degrees; a striped one, an arrow or a bolt too) is caught: no damage, the attacker
 *  (a melee one within `reach` tiles) staggers `stagger` s and is shoved `knock`, and you answer at once with a
 *  full-force blow. Catch nothing and you're stuck `open` s more. */
export const COUNTER = { cooldown: 12, windup: 0.08, hold: 1.2, open: 0.4, arc: 180, stagger: 1.2, knock: 2, reach: 3.2 };

/** The Warrior's LEAP (sim/leap.ts; in the War Cry's place, its id 'horn' kept for saves; the words are placeholders):
 *  after `windup` up into the air and down on a spot you aim at, `min` to `max` tiles off (a wall or a drop on the way
 *  and it lands short). `air` s in the air, untouchable. Landing: everything in `radius` takes `dmg`, small goblins are
 *  knocked flat `stun` s, big ones stagger `stagger` s, crates and barrels burst (`propDmg`). `height` is the tiles
 *  the sprite rises at the top of the arc. */
export const WARRIOR_LEAP = { cooldown: 14, windup: 0.12, recover: 0.2, air: 0.5, min: 1.5, max: 5, fallback: 4, radius: 2.2, dmg: 18, knock: 9, stun: 1.2, stagger: 0.5, propDmg: 30, height: 1.1 };

/** The Ranger's volley: shot high at a spot (to the pointer on a laptop, the goblin you face on a
 *  phone, else `fallback` ahead). After `delay`, arrows fall there every `every` for `time`: each fall
 *  hits every goblin in `radius` for `dmg`, and small ones flinch (held in it). */
export const VOLLEY = { cooldown: 18, windup: 0.25, recover: 0.3, range: 8, fallback: 5, delay: 0.7, time: 2.4, every: 0.3, radius: 2.2, dmg: 5, flinch: 0.2 };

/** HEARTSEEKER (sim/heartseeker.ts; Kyle, 2026-11-23, in Send the Hound's place, its id 'sic' kept): aim `windup` s
 *  standing still, then one arrow of `dmg` out to `range` at the goblin you face, through a shield. */
export const HEARTSEEKER = { cooldown: 20, windup: 0.8, recover: 0.3, range: 14, dmg: 120, speed: 40, knock: 10 };

/** The Rogue's vanish: smoke at your feet. Goblins lose you (even close) for `time` or until you
 *  strike; any blow wound up at you is dropped; small ones in `radius` cough and flinch. While vanished
 *  you move `pace` times as fast, and your first blow out of it is an ambush (Kyle, 2026-11-23: tuning.ts
 *  STEALTH.ambush and its stun, sim/combat.ts). */
export const VANISH = { cooldown: 18, windup: 0.06, recover: 0.1, time: 4, radius: 2.2, cough: 0.8, pace: 1.3 };

/** The Rogue UNSEEN (sim/unseen.ts; Kyle, 2026-12-24: "blanket get invisibility after being in corn for x seconds till the
 *  first attack"): any Rogue `wait` s in cover (shared/vale/cover.ts), standing or walking, without striking or being hit,
 *  and nobody can find them, for as long as they like and wherever they go, till they strike or anything hits them. It
 *  does not come while a foe within `watch` tiles is looking at them (`eye`: how squarely, 1 dead ahead). Whoever was
 *  after them goes to where they were last seen, at `pace` of its walk, looks about, and gives up after `search` s (a
 *  boss never does). */
export const UNSEEN = { wait: 2, watch: 3, eye: 0.3, search: 6, pace: 0.55, near: 1.6 };

/** The Rogue's knife fan, a shotgun (Kyle, 2026-11-23): `count` knives in a tight cone, `spread` radians
 *  either side of where you face, out to `range`. Each knife does `dmg` within `full` tiles, falling to
 *  `far` at its range, and each is its own shot, so up close a goblin takes several. */
export const KNIVES = { cooldown: 12, windup: 0.12, recover: 0.25, count: 7, spread: 0.3, dmg: 10, far: 4, full: 1.5, knock: 3, speed: 18, range: 4.5 };

/** The Rogue's smoke bomb (Kyle, 2026-11-05; it took Shadow Step's place among the three): thrown up to
 *  `range` (where you aim, else the goblin you face, else `fallback` ahead), it lands after `flight` and
 *  smokes `radius` round for `time`. The smoke's rules (sim/smokebomb.ts, sim/flasks.ts): no goblin sees
 *  anyone in it, nor anyone at all from inside it, unless close (POTION.seen); a blow wound up across
 *  its edge is dropped, an archer's too. Goblins in the smoke see no one, even close: they stumble
 *  about, and the big ones (`blindWeight` and up) swing blind (`blind`) every `blindEvery` s
 *  (Kyle, 2026-11-23: "run around while it's up but can't attack you, but can AOE blindly"). */
export const SMOKEBOMB = {
  cooldown: 16, windup: 0.15, recover: 0.2, range: 6, fallback: 3.5, flight: 0.45, radius: 2.4, time: 5,
  stumble: 1.4, turn: 0.7, blindWeight: 2, blindEvery: 3,
  blind: { windup: 0.9, active: 0.1, recover: 0.8, dmg: 16, knock: 6, range: 2.1, arc: 150, unblockable: false },
};

/** The Mage's fire ring: fire bursts out around you (`radius`), throwing goblins off and setting them
 *  alight, then burns on where it stood for `linger`, lighting anything that walks in (every `every`). */
export const FIRE_RING = { cooldown: 16, windup: 0.2, recover: 0.3, radius: 2.6, dmg: 12, knock: 12, linger: 4, every: 0.5 };

/** The Mage's storm tether: lightning ties you to the goblin you face within `range` for `time`. Every
 *  `every` it strikes for `dmg` (storm, so it jumps on to wet goblins near it). It snaps past `snap`; when
 *  its goblin dies it takes the nearest other within `range`. */
export const TETHER = { cooldown: 16, windup: 0.15, recover: 0.2, range: 7, snap: 9, time: 4, every: 0.5, dmg: 6 };

/** The Cleric's censer chain: it hauls the friend in most need within `range` (where you point, on a
 *  laptop) to your side at `speed`, blessed for `bless`. With no friend in reach it takes the goblin
 *  you face instead: a small one is dragged in and reels for `stun`; a big one only flinches. */
export const CHAIN = { cooldown: 14, windup: 0.15, recover: 0.2, range: 8, speed: 16, bless: 3, stun: 1, dmg: 6 };

/** The Cleric's lantern light: the censer opened, the coal's light flooding out to `radius` after
 *  `windup`. Goblins in it take `dmg` and are thrown back, small ones blinded for `blind`; friends in it
 *  (you too) mend `heal`. Both grow with the coals in the censer, like every heal. */
export const LIGHT = { cooldown: 18, windup: 0.3, recover: 0.3, radius: 3, dmg: 12, knock: 8, blind: 1.5, heal: 12 };
