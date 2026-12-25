# Crew: the goblins' deaths, seen from far off, and the rest of the sorts (branch crew-fallg)

What the figure checker found on the phone (crew/check2/figures), put right; after `crew-goblins.md`, slices 9, part of 10, and 15 of docs/design/crisp-figures.md.

## 2026-12-24: they die as what they are

- **No goblin turns into the old green figure when it dies.** The dead keep the body they had (`crispdead.ts`); today's figure is not made or posed for them
  at all. The room's word says how (`e.death`), and what struck it (the hit event's `src`, kept by `hitways.ts` and `deathways.ts`) says which of these: cut in two, beheaded, an arm off
  and opened, run through (spear, rapier, javelin), burned, burst, crushed (a mace, a flail), carried over by an arrow that stays in it, frozen and broken, a plain fall, and dropping of poison with no blow.
- **How.** What stays whole plays a line of key poses (`gobdeaths.ts`, `deadkeys.ts`); what comes off is some of the body's own bones let go together (`gobpieces.ts`): a true arc, a hop,
  and at rest on its flattest side ON the ground, by its own points measured, on the slope there is. So nothing floats or stands: `tests/crisp-gobdeaths.test.ts` holds every sort to that in every death, both ways round.
- Struck from in front they go back, from behind on to their faces, turned across the way they were thrown so they are not end on to you. Down in half a second. One in four cut in two drags itself on; one in four opened holds the stump. (Kyle, 2026-12-06.)
- **Blood** (`gobblood.ts`): facets in four dark reds, lit as the goblin is, thrown along the blow, streaks where drops land, a pool that spreads. The flat red squares of `gore.ts` are left out for these. The raw ends (`gobgore.ts`) are a second skin put on at death, so the living weigh nothing more.
- They lie as long as today's do (`actDur`) and sink at the end as they did.
- How each died is kept by its number for when it is off the screen and back; a number used again (another room) is a new goblin with its own death.

## 2026-12-24: seen at twenty tiles at dusk

- Only far off: nothing changes nearer than 6 tiles past your hero, all of it by 14 (`farOff`, `uFar`, `laypass.ts`). More of them takes its lighter tones, their inner lines thin, the side toward the light has a pale line, broken where what it runs along is dark, the eyes are half as wide again and what they hold is stouter. No glow, no lamp.
- Oiled and burnt goblins are a shade lighter near to as well, and take more of it far off.
- Measured on the page with the checker's own sums (figure over ground, 0.85 wanted; it moves by about 0.05 a run): the least at 15 tiles is oiled 0.85, then spear 0.88, looter 0.89; at 20 tiles banner and stoker 0.88, oiled 0.89. The rest are 0.90 to 1.41.
  Which sorts take more than their share, and how much: `DARK` in `crispgobbody.ts`.
- Thirty goblins cost what they did: 120 draws (today's 455), 10.6 to 14.9 ms here in software against 9.2 to 11.5 for today's figures in the same runs.

## 2026-12-24: the view no longer drops when the shield line hits you

- It lifts to look behind you when your hero goes toward the lens, and a blow's shove counted as going. It does not now (`view3d.ts` `goingDown`). Walking back, and foes at your back, lift it as before. The colours were the lamps' haze, put right that morning.

## 2026-12-24: every sort

- Bodies of their own for the valley's three, by their part in the pack: **the spear runner** (a horse's skull reared over his face, a mane, a pale tail on the spear), **the horn blower** (a bull's horn as long as he is, stood up over his back; he swings it to his lips to call), **the shield line** (a length of palisade, limed across: a line of them is one white bar under a row of points; an iron pot).
- **The netter** (a wide straw hat, a weighted net he whirls and throws), **the torch** (a burning club, brands on his back), **the hexer** (a stag's antlers, a skull on a staff), **the drummer** (a pale drum on his belly, beaten on the room's own beat), **the banner** (a red rag with a pale hand), **the oil thrower** (a cask, a funnel for a hat, a pot let go as the room lets it go), **the sapper** (a candle on his pot, a pick), **the stoker** (a furnace door for a face), **the ironhide** (a boiler and a bucket; both gone when its plate is off).
- **The butcher**, named or not; a named one keeps the weapon (cleaver, hook, maul) and the trophy (skulls, ears, a helm, teeth) its name has always given it (`butcherparts.ts`). Anyone with a name, and a champion, wears war paint, finger bones, a skull and a topknot (`gobmarks.ts` `named`); a champion is drawn at the size the room says.
- Gear is a file a sort (`gobhorse`, `gobhorn`, `gobstakes`, `gobnet`, `gobfire`, `gobhex`, `gobdrum`, `gobflag`, `goboil`, `gobsap`, `gobstoke`, `gobiron`, `gobbutch`); how they go about it `gobodd.ts`, `oddkeys.ts`.
- `scripts/gob-soft.sh poses|deaths|far` draws any of it in Node in three seconds, no build and no browser; `far` lays them on the checker's empty frames and prints the numbers.
- Left in the old figure: the meaty sorts (Planker, Swingle, Forker, Kegman, Pouncer, Gorger), the Staithe's and the hangman's own, the bosses. None is in the valley.

Claude Opus 5.6
