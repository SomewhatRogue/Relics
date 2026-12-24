/**
 * What the hungry do with open ground (docs/design/far-and-near.md, "What the hungry do with it", 1 to 3): the spear runner, the
 * horn blower and the shield line. Every number of theirs, and which body each comes in. A role in a pack's list makes one, so only
 * the packs that ask for them have them, and only on a map of the valley. The rules: sim/spearrun.ts, valehorn.ts, valeline.ts. Pure.
 */
import type { Role } from '../encounters.js';
import type { Foe } from '../terrain.js';
import type { EnemyAttackSpec } from '../tuning.js';

/**
 * THE SPEAR RUNNER. He sees a hero `see` tiles off, stands and lowers his spear for `lower` s, and comes: `pace` tiles a second at
 * first, `gain` more every second, at most `top`. Until he is `lock` tiles off he turns after his hero (`turn` radians a second) and
 * makes for where they are going (`lead`, a share of it); after that the line is fixed and he runs `past` tiles beyond where they
 * stood, then stands `open` s with his back to them. Something solid, or a friend, in the way: down for `wall` s.
 * (His friends step out of his way, but for the ones within `aside` tiles of a hero, who have their eyes on them: that is the bait.) A heavy shot trips him
 * for `trip` s. Till he has his line (nothing and nobody in it) he comes on at `wait` tiles a second. He wants `least` tiles to run in, begins from `from` at most, and does it again no sooner than `again` s.
 */
export const RUNNER = {
  hp: 26, see: 30, from: 26, least: 13, lower: 1, pace: 4, gain: 3.4, top: 11.5, turn: 0.7, lead: 0.8, lock: 8.4, past: 4.2, carry: 1.5, wait: 1.8,
  open: 1.6, wall: 2.4, trip: 1.2, again: 11, longest: 6, friend: 4, aside: 2.4,
  spec: { windup: 1, active: 6, recover: 1.6, dmg: 30, knock: 13, range: 26, arc: 0, radius: 0.5, unblockable: true } as EnemyAttackSpec,
};

/**
 * THE HORN BLOWER. He keeps `keep` tiles from every hero, on the highest ground he can find near him (`look` tiles round, again every
 * `every` s; standing where they can see him counts for `shown` tiles of height, and more than `over` tiles
 * above them is no good to him, for up there they cannot), and moves at `pace` tiles a second, slower than a hero. `first` s after he wakes he may lift his horn, for `lift` s: any
 * hit stops it, and it is `again` s before he tries again. Blown, the nearest camp still asleep within `call` tiles comes: at `hurry`
 * tiles a second, a leg of `leg` tiles at a time (aimed again every `aim` s), on its guard `arrive` tiles off, giving up after `tire` s.
 * With nobody left to call he comes in with the rest, and hits `harm` as hard as they do.
 */
export const BLOWER = { hp: 24, see: 28, keep: 18, far: 27, look: 10, shown: 6, over: 4, every: 2.5, pace: 2.6, first: 7, lift: 2, again: 14, call: 75, harm: 0.6, hurry: 4.6, leg: 14, aim: 2, arrive: 18, tire: 50 };

/**
 * THE SHIELD LINE. Shields walk abreast, `gap` tiles apart, at `pace` tiles a second, and turn together (`turn` radians a second) to face
 * the nearest hero; archers walk `back` tiles behind, `wide` apart. They stop `stop` tiles off and one at a time strike. A shield down:
 * the rest close up, or (`charge`, the chance) break and come at you; one alone always does. Fire under any of them breaks it at once.
 * `catch`: how much quicker one out of his place walks to it. `loose`: how far out of place still counts as in line.
 */
export const LINE = { see: 25, gap: 0.78, pace: 1.7, turn: 0.38, back: 3.2, wide: 1.1, stop: 1.15, charge: 0.5, catch: 2.2, loose: 0.12 };

/**
 * In the picture of a phone held upright (docs/design/valley-crew.md, 1: 8.5 tiles across at the hero, 0.27 more either side for each
 * tile ahead; the camera never turns from north). A run begins only from in it, so nobody is run down by what they never saw, and a
 * horn blower would sooner stand in it than not. `part`: only so much of its width, about the middle.
 */
export const inPicture = (h: { x: number; y: number }, p: { x: number; y: number }, part = 1): boolean => p.y < h.y && Math.abs(p.x - h.x) <= (4.25 + 0.27 * (h.y - p.y)) * part;

/** Each role's body: an ordinary sort's (what is drawn, what it wears), with its own health. (The blower is drawn as the Hornblower, whose horn is at its belt.) */
export const OPEN: Partial<Record<Role, Partial<Foe>>> = {
  runner: { variant: 'lunger', hp: RUNNER.hp },
  blower: { hp: BLOWER.hp, harm: BLOWER.harm, elite: ['horn'] },
  rank: { variant: 'shield' },
  rankbow: { bow: true },
};

/** How far each of them sees (tiles, in full daylight), being on the look-out; 0: as any goblin does. */
export const farSight = (role?: Role): number => (role === 'runner' ? RUNNER.see : role === 'blower' ? BLOWER.see : role === 'rank' || role === 'rankbow' ? LINE.see : 0);

/** How much of that behind them: the runner and the blower keep turning about (a hero creeping is still seen from less far); a line looks to its front. */
export const rearSight = (role?: Role): number => (role === 'runner' || role === 'blower' ? 1 : 0.5);

/** A pack just laid: none of these is an elite too (but for the blower's horn), and a shield line stands in its line, facing south, the archers behind. */
export function drawUp(foes: Foe[], at: { x: number; y: number }): Foe[] {
  for (const f of foes) if (f.role && OPEN[f.role]) f.elite = OPEN[f.role]!.elite && [...OPEN[f.role]!.elite!];
  const put = (role: Role, gap: number, y: number) => foes.filter((f) => f.role === role).forEach((f, i, all) => ((f.x = at.x + (i - (all.length - 1) / 2) * gap), (f.y = y)));
  if (foes.some((f) => f.role === 'rank')) put('rank', LINE.gap, at.y), put('rankbow', LINE.wide, at.y - LINE.back);
  return foes;
}
