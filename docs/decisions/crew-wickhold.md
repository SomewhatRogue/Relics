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
- **The hall's door was behind the forge** (seen from the hall's own step the lens looked through the forge's roof). The lane's three fronts are a tile or two narrower and end
  at x 27, so the hall stands whole at the head of the square, its red door in the first picture. `wickhold.test.ts` now stands the lens at every named door and fails if its name is hidden.
- **What a house hides is not drawn** (`vale/wickhold/behind.ts`): a map of how high everything stands, a little under what is drawn, and a line walked over it from the lens. People wholly
  behind something, and door names and steps the same way. A villager is 18 meshes and as many again in shadow, so from 15 tiles off they cast none. A LANDMARK MADE LOWER than its line
  in `TOPS` there needs that line lowered; one made taller needs nothing.
- **You fish from the pond's south bank**, the water before you and the town over it (today's seat is on its west, off the side of a phone held upright). Fishing no longer makes the
  low view's pixels bigger, which it did to come a step closer in the old one.
- **Lamps are low** (`lights.ts`): two or three stand together at every door with the wall a step behind them, and at the strength one lamp in a field wants the town hall's front burned white at night.
- **You arrive facing up the town**, not at the lens.
- **Tools:** `scripts/wick-draw.ts` draws it in Node in seconds; `scripts/wick-look.cjs` in the browser; `scripts/wick-walk.ts` walks to every spot, door and person and opens each.

Claude Opus 5.6
