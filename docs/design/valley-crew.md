# The crew: rebuilding the world for the low camera

Kyle, 2026-12-24: "Lets make sure we're spinning up proper swarms around this complete with checkers and rebuilding the world around this new
camera angle aesthetic. Specifically we'll want it continued to be designed for vertical mode on a phone but desktop nodes should be good too.
This also opens up some other ability types and attack types and will make targeting even more important."

The look is locked (CLAUDE.md, valley-look.md). The plan is valley-map.md. This is how a crew builds it. Everyone on it reads this whole page first.

## 1. The phone held upright comes first

390 by 844, touched with two thumbs. Compose there, then check the laptop (1200 by 750). What the camera shows, in tiles across:

| How far ahead of the hero | Phone | Laptop |
| --- | --- | --- |
| At the hero | 7.4 | 21 |
| 10 | 13 | 37 |
| 20 | 19 | 53 |
| 40 | 30 | 84 |
| 80 | 51 | 146 |
| 150 | 88 | 255 |

- **Build deep, not wide.** The way on runs away from the camera (north). A fight, a yard, a street is laid front to back: something at 8, at 16,
  at 28. A thing more than 4 tiles to the side of the road is not seen till it is well ahead.
- **Three heights in the picture:** the ground your hero is on, a middle thing (a wall, a gate, a cart at 15 to 25), a far thing over it. The far
  thing sits in the middle half of the width, or a phone cuts it off.
- **The top eighth is the bars and the bottom third is thumbs.** Nothing that matters is only there. A landmark must show below the bars.
- **Never surround from off the screen without a warning.** What comes from the side or behind shows at the edge first.
- **The camera never turns.** Every front, door, sign and face looks south, toward it. A place is entered from its south side and has a way back out.
- **Nothing tall between the camera and the hero** for more than a step or two: no wall over 1.5 tiles running east to west just south of where people fight.
- **Read at a glance:** a goblin at 20 tiles is about 30 pixels tall on a phone. Its kind is told by its outline and one bright thing, not by detail.

## 2. Rules nobody breaks

- CLAUDE.md's hard rules: the room decides, seeded `Rng` for outcomes, multiplayer from day one, no outside hosts, no em dashes, one job a file, under 200 lines.
- **True sizes** (`src/shared/vale/scale.ts`). Modelled facets off five-tone ramps (`three/vale/geo.ts`, `ramps.ts`). No textures, no flat cards, no glow.
- **Most things are walkable** unless they shape a way or a funnel, or can be broken (Kyle). No nook a body can push into and not get out of.
- **No new words on screen.** If your slice needs some, list them in your report for the lead; the lead sends them to the lore keeper and the line editor.
- The fight stays flat; hills are for the eye (`relief.ts`).

## 3. How a slice is built

- Your own folder, `/home/claude/crew/<slice>`, on your own branch, with your own port. Never touch another folder. Commit there, small and often, as
  `git -c user.name=SomewhatRogue -c user.email=minerley.kyle@gmail.com`; **never push**; the lead merges.
- Only the files your brief names, and new files. If you must touch another, a line or two, and say so in your report.
- **A place** is `src/shared/vale/places/<name>.ts` (what is there and what you walk into) and `src/client/three/vale/places/<name>.ts` (how it looks),
  with one line in each `places/index.ts`. `src/shared/vale/place.ts` says what goes in it. Reuse what `build.ts` has (`courses`, `thatch`, walls, fences).
- The machine is shared: two processors. **Every build, browser and test run goes through `scripts/heavy.sh <command>`** with a long timeout. Kill only by exact
  process number, and only what you started. Close what you open.
- Look at your own work before you say it is done: open the pictures with Read. Something that looks wrong to you is wrong.

## 4. How it is checked

A builder never passes its own work. Each slice goes to a **checker who has not seen it being made** and is given only the "done when" list and this page.

| Check | With |
| --- | --- |
| Looks right, phone first | `node scripts/vale-look.cjs '[["name",x,y],...]' --port=N --out=...`, every picture opened and judged against section 1 and valley-look.md |
| Can be walked | `npx tsx scripts/vale-walk.ts "<place>"`: 99% or more reached, every tight spot looked at |
| Plays right | `npx tsx scripts/selfplay.ts land:valley --class=...`, `node scripts/watch.cjs`, or a bot of your own |
| Costs little | draws and triangles from vale-look: no picture over 400,000 triangles on the phone, no place adding over 60 draws |
| Works with friends | `LAND=valley node scripts/vale-online.cjs` (once a wave, by the lead's checker) |
| Breaks nothing | `npm run check`, `npm run guards`, the test files touched |

A checker changes no code. It reports **PASS** or **FAIL**, each fault with where it is (a spot, a file and line), a picture, and how bad: *must fix*, *should
fix*, *taste*. The builder fixes the first two; the checker looks again. After two rounds the lead decides.

## 5. The first wave

| Slice | What | Files |
| --- | --- | --- |
| phone | The upright lens and the bars: landmarks clear of the bars, warnings at the edges | `lowview.ts`, `three/lowcam3d.ts`, a new `edgewarn*.ts`, the low view's css |
| aim | Choosing and holding a target at a distance (docs/design/aiming.md) | `targetlock.ts`, `three/lockmark3d.ts`, aim in `input.ts` |
| barrowby | Barrowby, its street and its tower | `places/barrowby.ts` (both) |
| lowfurrow | Lowfurrow, its strips and the great barn | `places/lowfurrow.ts` (both) |
| goblins | The archer, the shield and the others in the new figures | `three/crisp/*gob*` |
| ranger | The Ranger and her bows, the one who shoots furthest | `three/crisp/` new files for the Ranger |
| effects | Running already: the Mage and arrows, then all that is thrown | `three/effects/` |
| lead | Out of the town gate with no screen; merging; the plan for new abilities | `valley.ts`, `game.ts`, docs |

Next: the mill and its climb, Barrowby's bell as a fight, Tollan's Farm, the Rogue, the Mage, the Cleric, night and rain, water, Wickhold itself.
