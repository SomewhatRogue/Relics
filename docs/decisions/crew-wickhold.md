# The crew, Wickhold: the town remade for the low camera

## 2026-12-24: slice 1

Spec: docs/design/wickhold.md. In the low view only (`shared/town.ts` `LAYOUT.vale`, set from `lowview.ts` LOW); `?low=0` is today's town untouched.

**Where things are.** What is there and what you walk into: `src/shared/vale/wickhold/` (`ground.ts` heights, stairs, paving; `plan.ts` buildings, walls, rails;
`houses.ts` the plain houses and Rescue Row; `things.ts` the streets by the world's state; `people.ts` who and what stands where; `town.ts` puts it together from
today's map for the same world). How it looks: `src/client/three/vale/wickhold/`, a file a landmark, `index.ts` the list, `kit.ts` and `masonry.ts` what they are built of.

- **One axis up, one beside it.** The Rat Steps, the square, the Kirk Steps and the church's door are one line at x 38.5; the East Steps, the Market Steps and the
  Gate Road are another at x 56, a hundred tiles without a bend. A phone sees a third as wide as a laptop, so both ways are straight up the picture.
- **Nothing tall within 14 tiles south of anywhere people walk side to side** (the lens stands 13.5 behind you). That rule, not taste, put the infirmary and the lodge
  on a terrace right of the landing with the open square south of them, the graves on the slope over Smiths' Lane, and kept the ground between Rescue Row's two rows a green.
- **The church's tower** is 19 to its parapet and 34 to its point. From the square a phone shows about 23 tiles of it under the bars, so the empty belfry is at 10 to 19 and
  the spire goes up behind them. At 34 of plain tower its one telling thing, no bell, would never have been in a picture.
- **Heights are for the eye**, but sharp ones: `vale/grid.ts` keeps them on uneven lines, so a wall's drop is as steep as the wall. Everything that drops has a rail or
  a building along it, held by a test (nobody ever stands on ground that jumps more than a stair).
- **Doors** are ordinary blocks with the same ids, all facing south, so insides, coming back out, quest marks and runners needed nothing.
- **People are placed by name** (`people.ts`), not moved by district: buildings are three times the size, so no old distance from a door means anything. Somebody
  new in today's town lands at FALLBACK and the test says so.
- **You come in at the square's south lip**, from the gate and from the wood (`game.ts gateSpot`).
- **Two towns online.** A player's place goes to the town's room as WICKHOLD LOW here and WICKHOLD in today's (`townplace.ts`), so neither is drawn in the other's walls. The rooms
  behind the doors are the same rooms and stay shared. Chat and parties cross both as before.
- **Drawn a neighbourhood at a time** (19 tiles square), the whole town 180,000 triangles. It is put by when you walk out (`warm.ts` keeps one land and one town).
- **A laptop's lens for town** (`lowview.ts WIDE_TOWN`): at WIDE's tilt it sees five degrees over the horizon, and every roof, the Lantern's cap and the church were off the top.

Claude Opus 5.6
