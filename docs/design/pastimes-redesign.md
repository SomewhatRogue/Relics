# Fishing and arm-wrestling, redone

Kyle, 2026-11-29: "lets redesign fishing and arm wrestling", both the look and the play. Today both are flat painted
scenes (client/fishview.ts, armview.ts) over one-button rules (shared/fishing.ts, armwrestle.ts). This rebuilds each
as a small 2.5D scene in the game's own look (the jointed figures, the tile art, the pixel shading, the town's hour
and lamps) and gives each more to do with the thumb, still one hand on a phone. Both stay local (played in your own
browser, seeded, a refresh can't reroll: docs/plans/town-activities.md), and everyone in town still sees you parked
at the pond or the table.

## Fishing at the millpond

**The look.** The game's camera, a little closer: the millpond laid with the tile kit (bank, reeds, lily pads, the
mill stream coming in under the east wall), your hero jointed on the bank with a rod that bends, a line that hangs
and goes taut, a float that bobs in rings. Old Pennock on his stool along the bank. Fish show as dark shapes under
the water; a hooked one breaks the surface and splashes when it runs. Rain, mist and the hour as in town.

**The play.**
1. **Read the water.** Rises, bubbles and swirls come up here and there: signs of what's feeding where. The reeds
   hold rudd and tench, open water roach and bream, the deep middle carp and pike, the mill stream's mouth perch
   and eel (each species keeps its place, weights and fight from fishtune.ts).
2. **Cast where you mean.** Drag back from the hero and let go: the line of the drag aims, its length is the
   power (a keyboard: aim with the stick, hold to power). Land near a sign for a better chance at what's there; in
   the reeds for a snag.
3. **Strike on the bite.** As now: nibbles first (strike on one and it's gone), then the float goes under; tap.
4. **Play the fish.** It runs left and right; drag the rod against it (left when it runs right) to turn it, hold to
   reel while it tires, ease off when it pulls (the line's tension shows in the rod's bend and a small gauge). Let it
   reach the reeds and it can snag you. A big fish takes several runs.
5. **Land it.** It comes to the bank; its weight and kind come up, with a word from Pennock about it.

**A fish for the road** (Kyle, 2026-11-29: "fishing is unpaid but maybe gives you a damage or health or stamina
bonus depending on the fish, and the amount of buff and duration in missions depends on size. Only one active at
once"): a landed fish can be kept instead of put back. The hunters (pike, perch) give a harder blow, the big slow fish
(carp, tench, bream) more health, the quick ones (roach, rudd) and the eel more breath; how big it is for its kind
sets how much (damage +4% to +12%, health +8 to +30, breath +8% to +25%) and how many jobs it lasts (one to three).
One at a time: keeping another puts the last one back. Built first, on today's fishing (shared/fishmeal.ts).

**Rods and bait** (Kyle, 2026-11-29: better rods "a rare or unique loot in the world too with higher chances at
higher levels"; rods "straight upgrades and different bait matters, found as materials in the wilderness"; rods on
a rack, never in the bag):
- **Rods** are straight upgrades, kept on the rack at the pond (`Profile.rods`), never in the pack or traded; you
  fish with the best you have. Everyone starts with the plain rod. Better ones come out of chests on jobs, each
  player's own chance (decided by the room from the chest and the player, the same on every screen): the first
  upgrade now and then from level 1, the second from level 5, the best (one of a kind) from level 10 or a boss's
  chest; all likelier the higher the level. A better rod leans to bigger fish, holds a harder pull, reels quicker and
  brings the bite sooner.
- **Bait** is three new materials from the wild (the satchel, docs/design/materials.md): worms in turned earth and
  mud, grubs at the foot of trees, minnows in the shallows, laid on the land's maps by their seed and picked up by
  walking over them as hide and silk are. At the pond you choose what to put on (one used a cast) or fish bare:
  worms bring roach, rudd, perch and eels, grubs bream, tench and rudd (and the odd carp), a minnow pike and perch.

**Kept.** No pay. Wickhold's board of the best fish (Best in Wickhold) stays as it is. New: **your catch book** (each
kind's best, and how many).

## Arm-wrestling at the Drowned Rat

**The look.** Close over your shoulder at the Rat's table: your hero jointed (arm, shoulder, face), the regular
across the table jointed in their own look (the drunk, the card sharp, the watchman, Barkeep Gannet), hands locked
over the table, a candle between, the regulars of the Rat crowded round in the dark and calling out. The locked
hands tip toward one pad or the other; faces strain; the table jumps when someone heaves.

**The play.** One button still, but more than a bar:
1. **The grip.** As the hands lock, a beat: tap on it for a good grip (a head start); late or early, a poor one.
2. **Push and breath.** Holding pushes their hand down but spends your breath (a ring round the button); letting go
   breathes back and they gain. Win by spending it where it counts.
3. **Their heave, read from them.** Before they heave they show it, their own way (the drunk sways back, the card
   sharp's eyes flick, the watchman sets his shoulder, Gannet goes still). Be holding when the heave lands and you
   hold it; be resting and you lose ground. Each regular's rhythm is their own (from their armtune.ts numbers).
4. **The finish.** Near a pad, a last flurry: tap as fast as you can, both of you, to put it down or save it.

**Kept.** The bets (stakes.ts), the four regulars and their order, a Warrior's stronger arm.

## How

- Each a scene of its own in the 2.5D view, with its own small rule file kept pure and seeded as today
  (shared/fishing.ts and armwrestle.ts grow the new steps; their numbers in fishtune.ts and armtune.ts). The flat
  scenes stay for `?route1=0` and phones without WebGL.
- New player-facing lines (Pennock, the regulars, the catch book) go through the lore keeper and the line editor.
- Tests: the rules' seeded runs as now (the same holds and drags give the same fish and the same bout).

## Slices

0. A fish for the road, on today's fishing.
0b. Rods (from chests, on the rack) and bait (from the wild), on today's fishing.
1. Fishing's scene (the look) on today's rules.
2. Fishing's new play: signs, aimed casts, playing the fish, snags; then the catch book and the record board.
3. Arm-wrestling's scene (the look) on today's rules.
4. Arm-wrestling's new play: the grip, breath, tells, the finish.

## Kyle's calls

- No pay; a kept fish is a buff for the road instead (above). The town's board is the one already there.
