# Fishing and arm-wrestling, redone: decisions

The spec is docs/design/pastimes-redesign.md. Signed Claude Opus 5.5.

## 2026-11-29: slice 0, a fish for the road

- **Kyle:** "Fishing is unpaid but maybe gives you a damage or health or stamina bonus depending on the fish, and the
  amount of buff and duration in missions depends on size. Only one active at once."
- `shared/fishmeal.ts`: the kind sets the stat (pike and perch damage; carp, tench and bream max health; roach, rudd
  and the eel stamina), the size for its kind sets how much (damage +4% to +12%, max health +8 to +30, stamina +8%
  to +25%) and the jobs it lasts (one, two, three). "Duration in missions" read as whole jobs: easy to make it time
  within a job instead.
- Kept on the save (`Profile.meal`), one at a time. A job's start (`Game.startJob`, `startRemote`, not a guest
  following again mid-job) spends one; the fish rides the input that job (`Intent.meal`, as the Deep's marks) and the
  hero takes it on (`sim/deepmarks.ts`), added in `sim/gearstats.ts` (health refitted when it changes).
- The landed card offers KEEP IT or PUT IT BACK, says what it gives and warns when another is kept; the pack's foot
  shows it (`client/mealrow.ts`). Lines through the lore keeper and the line editor.
- The record board stays the town's own Best in Wickhold.
- Tests: `tests/fishmeal.test.ts`.

## 2026-11-29: slice 0b, rods and bait

- **Kyle:** better rods "a rare or unique loot in the world too with higher chances at higher levels"; picked a rod
  rack (never in the bag) and "upgrades + bait": rods straight upgrades, bait from the wild deciding the fish.
- **Rods** (`shared/rods.ts`): plain, ash, yew, the Miller's; each better at all four things (a lean to bigger fish,
  a line that holds more, a quicker reel, a sooner bite). On the rack (`Profile.rods`), the best fished with. From
  chests (`sim/rodfind.ts`, called as a chest starts opening in `sim/chests.ts`): each player's own chance, from the
  chest, the player and the level alone (FNV), so no roll of the room moves; ash from level 1, yew from 5, the
  Miller's from 10 or any boss's chest; more each level, a boss's chest double. A `rod` event; the client adds it
  (`client/game.ts`) and says its name over the chest (`fxmagic.ts`).
- **Bait** (`shared/bait.ts`): WORMS, GRUBS, MINNOWS, three new materials (`shared/materials.ts`, drawn the tile way in
  `client/tilemats.ts`), laid on every land job's room by `sim/baitlay.ts` (from `sim/landroom.ts`, its own stream of
  the seed): worms in earth and mud, grubs at the foot of trees, minnows in the shallows, two of each at most. At the
  pond a picker as you sit down (and when the chosen one runs out); one used a cast. Worms bring roach, rudd, perch
  and eels; grubs bream, tench and rudd; minnows pike and perch (`rollFish` weights).
- The line gauge reads against the rod's own breaking point (`fishview.ts`).
- Names through the lore keeper ("A PLAIN ROD", "BARE HOOK"). Lore notes for the bible from it: the millpond inside
  the walls, a miller once on its stream (nothing said of him), not Fennick Ford's mill; fishing never touches the Want.
- Tests: `tests/rodsbait.test.ts`.

## 2026-11-29: slice 1, fishing at the real pond (2.5D)

- With route 1 on and the 2.5D view showing, fishing no longer opens a flat screen: the town stays drawn, the camera steps two whole pixel sizes closer and leans toward the water, and the hero sits on the bank with a rod (`three/fishing3d.ts`: `poseFisher`, `makeRod`, `FishGear` for the sagging line, the float that bobs, twitches on a nibble, sinks on a bite and drags on a run, and the fish's shadow).
- The cast meter and tension gauge sit over the world on a clear canvas (`fishview3d.ts`); the game's own bars and buttons hide while fishing (`body.fishing-world`).
- The old flat view still serves the 2D view and `?route1=0`. Rules unchanged, so no sim tests touched.
- Claude Opus 5.5

## 2026-11-29: the millpond rounder and bigger

- Kyle: "We can adjust the pond to look less square if possible even bigger is ok". The pond in the new town (`shared/layoutplan.ts` `POND_WATER`) is nine rows stepped into an uneven oval, about 8 by 7 tiles where it was a 6 by 6.4 box. It grows east and north, where the park has room; the west bank keeps Old Pennock, the coop and the fishing seat, the north bank the bench, the works stall stays below. The park's three reeds moved out of the new water to its banks.
- Its banks are rounded off in the 2.5D redraw the way a wild pool's are: water marked `soft` (a new paint-only field on `Water`, shared/arena.ts) turns on `waterfield.ts`'s `soften` and the floor's rounded bank (`three/redrawfloor.ts`), which before ran only on wild grassy maps. The room still wades the rows as boxes.
- The float in the 2.5D fishing scene goes up to 4.5 tiles out now (was 3.4), to fill the bigger water.
- Claude Opus 5.5

## 2026-11-29: Kyle's first go at the pond; slice 2a, reading the water and aiming the cast

- Kyle: casting went "into the direct[ion] with no way to aim (on desktop)"; "I like the idea of zooming in a little and actually casting into areas and seeing disturbances where there are fish and/or weeds". Slice 2 split: 2a (this) reading the water and aimed casts; 2b playing the fish, snags; 2c the catch book.
- **Aim:** touch or point at the water and hold; the meter now says how true it lands (its top, marked gold, on the mark; let go early and it lands off it, up to `READ.scatter`). A ring on the water shows the aim. Space casts at the last aim. The float goes where it landed and comes in toward the seat as you reel.
- **The water** (`client/fishwater.ts`, `PondWater`): how deep a spot is (0 by the bank, 1 the deepest) is how far out the cast is for the rules. Signs come and go from a seeded Rng: rises (roach, rudd), bubbles (eel, tench, bream, carp), a swirl (perch, pike); weed beds off the reeds. A cast within `READ.near` of a live sign is by it: that kind five times likelier and the bite sooner; in the weeds, rudd and tench likelier (`shared/fishing.ts` `CastAt`, `FISH.sign`, `soon`, `weeds`). Drawn in `three/pondsigns3d.ts` as one-pixel lines and two-pixel dots (thinner shapes vanished at this pixel size).
- **The board** now re-rolls a claimed fish with the rod, the bait and where it landed (`FishClaim.rod`, `bait`, `at`, cleaned in `fishboard.ts`): since slice 0b it had rolled without the rod and bait, so a catch could differ from what you landed.
- **Camera:** one step closer (was two) and framed on a spot between the seat and the pond's middle, the whole pond in view on a phone.
- **Also from the same go:** "JAVELIN DARK" on starting to fish. A panel or pastime holds the hero still, but clicks and keys still counted underneath and all fired on the way out; now the fight presses made meanwhile are dropped (`input.ts` `drop`, main.ts). The works stall, cart, Judd and his crew moved 9 tiles east off the pond's south bank ("the works below it blocks the pond", `layoutmove.ts`), the washerwoman's round with them, now from the pond's east bank and along the lane by the rescued families' homes. The hound no longer plays fetch while you fish (the stick landed in the pond and it stood on the water).
- New lines (hintAim) through the lore keeper and the line editor. Claude Opus 5.5

## 2026-11-30: the creel, the vault's fish shelf, eat when you choose; facing the water

- Kyle: "a way to have the fish in your inventory and be able to put into the bank and you choose when to eat it"; his calls: fish get their own area in the pack and in the vault; "a creel ... the fisherman sells, like 10s for the first one that holds 3 and 20s for the next that holds 4, etc."; eating while another fish still works replaces it, asked first.
- `shared/creel.ts`: Pennock's creels hold 3, 4, 5, 6 at 10, 20, 30, 40 silver (`CREELS`); the vault's fish shelf holds 12 (`CELLAR`, my number). `Profile.creel`, `catch`, `cellar` (progress.ts), kept honest in save.ts.
- A landed fish: KEEP IT (into the creel; dim with a word when there's no creel or it's full), EAT IT (on the bank, the meal for the next jobs; with a fish still working, asked first), PUT IT BACK. Before this, KEEP IT ate it at once.
- The pack lists the creel under the running buff: each fish, what it gives, how many jobs, EAT; with a fish still working the first tap turns the button into the question and a second eats (`mealrow.ts` `creelRow`, one line in `pack.ts` for `data-eat`). The counting house shows the fish shelf and the creel as tiles; a tap moves one (`stores.ts` `fishShelf`). Pennock sells the next creel up beside TAKE A ROD.
- What a fish gives now says the bar as the class does: a Mage's MAGIC, a Cleric's FAITH (`FISHW.gives` through `barWords`; the lore keeper caught it saying "stamina" for everyone).
- Facing: the hero turned to where the mouse was as they sat; now the fishing pose faces the cast once it's out, else the aim, else the pond's middle (`fishing3d.ts` `fishFacing`), the line too.
- New lines through the lore keeper and the line editor. Claude Opus 5.5

## 2026-11-30: one fish without a creel

- Kyle tried to keep a fish with room in his pack and no creel, and it wouldn't go. Now you carry one fish without a creel, wrapped in dock leaves in your pack (`shared/creel.ts` `BARE`); a creel holds 3, 4 and up as before. The pack and the counting house show it under FISH until you've a creel. Full, the card says so and that Pennock's creels hold more (through the lore keeper and the line editor). Claude Opus 5.5

## 2026-11-30: the pack's card beside the doll (a small edit in the UI chat's pack.css)

- Kyle: "this HUGE blank space to the bottom right that we should be showing item descriptions etc in". On wide screens (700px and up) the pack is a grid: the doll down the left, the bag top right, and the piece's card under the bag beside the doll, in place of below everything. Phones unchanged. Claude Opus 5.5
