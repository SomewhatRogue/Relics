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
