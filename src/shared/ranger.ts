/**
 * The Ranger's kit rules (Kyle's weapons rework, 2026-11-03). Every bow is a short sword on a tap and
 * the bow on a hold. The longbow's draw grows to full; let go on the white flash and the arrow is a sure
 * crit that BLINDS what it strikes. The shortbow is unchanged. The crossbow aims if a bolt is on it and
 * winds if not; a bolt pierces a line and shoves, and a reload wound in one go glints for a harder,
 * further shot. The room judges with these numbers and the client draws from the same ones.
 */

/** The longbow's perfect release: what it strikes is blinded `time` s (a butcher, champion or BIG ONE `big`
 *  as long, a boss `boss` s). Blind is confusion (sim/confuse.ts, docs/design/teeth.md item 14): it goes for
 *  the nearest thing within `near` tiles, hero or goblin, its aim thrown off by up to `skew` degrees (a boss
 *  `bossSkew`, any range), rolled again every `turn` s; its blows land on goblins at `foe` of their damage
 *  (a small one flinching `flinch` s; a boss's on its partner `bossFoe`, and a boss turns on a partner only
 *  within `bossNear`). With nobody near it blunders about at `pace` of its speed. Another
 *  blind lands only `rest` s after one runs out (a boss `bossRest`). */
export const BLIND = { time: 2.5, big: 0.6, boss: 2, near: 4, skew: 55, bossSkew: 35, foe: 1, flinch: 0.3, bossNear: 2.5, bossFoe: 0.5, rest: 4, bossRest: 10, pace: 0.45, turn: 0.7 };

/**
 * The crossbow. A reload is `reload` s of winding (it keeps what you've wound if you let go or move). A
 * plain bolt runs through `pierce` goblins; a glinted one (wound full in one go) does `glint` times the
 * damage, shoves `shove` times harder and runs through the whole line.
 */
/** The shortbow (Kyle, 2026-11-08): quick to full, and let go early it's a full shot anyway, so its flash
 *  has to be worth catching: a shot loosed on it does `perfect` times the damage. */
export const SHORTBOW = { perfect: 1.4 };
export const XBOW = { reload: 1, glint: 1.5, shove: 1.6, pierce: 3 };
/**
 * THE LONG DRAW (sim/longdraw.ts; Kyle, 2026-12-24: "Oh I love that. yes."): a longbow on the valley's ground, held on past
 * its full draw while standing still. `beat` s after the flash (never before the flash's own window shuts) the view goes
 * down the arrow, and `draw` s later one shot is ready that goes `reach` times as far, `speed` times as fast and lands
 * `dmg` times as hard; let go on that second flash, `perfect` times again (and a sure crit that blinds, as any perfect
 * arrow). Rooted from the beat on: a dodge or a blow breaks it and gives nothing back. Two arrows drawn in that time do
 * more to anyone the bow already reaches: this is for whoever it does not. `still`: a stick pushed less than this is
 * standing. Goblins within `wake` tiles are awake while it is up and for `after` s once it is loosed (dozing past `doze`),
 * so nobody shoots a statue. The view stays `watch` s to see it home, if she does.
 */
export const LONG_DRAW = { beat: 0.35, draw: 1.65, reach: 2, speed: 2, dmg: 1.25, perfect: 1.2, still: 0.05, wake: 64, doze: 68, after: 8, watch: 0.8 };
