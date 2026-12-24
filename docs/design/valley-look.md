# The valley's look: one scale, one hand

Kyle, 2026-12-24, on the low view over the old maps: "I like it but now the world feels not appropriately sized. I think it's probably because
there's still some flat pixel things (bushes etc) and it makes it seem a little disjointed. Should do everything in the new style unfortunately,
but also remake everything in the new way." **LOCKED the same day: "this is the style I want, lock it."** The test piece is `?land=drove&low&crisp` (`shared/vale/`, `client/three/vale/`).

## What was wrong

1. **Size.** The hero stands 2.2 tiles. A house's wall was 2.45, a church 4.1. From above that passed; from behind him he could see over the eaves.
2. **Three hands.** Flat cards (bushes, trees, hay), boxes (houses) and the crisp figures, each at its own pixel size.

## The rules

- **A tile is 0.8 m; a person is 2.2 tiles.** Every size comes off `shared/vale/scale.ts`, used by what is drawn and what is walked into.

| Thing | Tiles | Against a person |
| --- | --- | --- |
| Door | 2.75 | Walks through it |
| Eave, ridge of a cottage | 3.7, 8.2 | Over your head, four of you |
| Barn's ridge | 12 | Five and a half |
| Hedge, wall, wheat | 2.1, 1.5, 1.5 | Eyes, chest, chest |
| Oak | 17 | Eight |
| Mill, church tower | 26 | Twelve: seen from anywhere |

- **Everything is modelled, nothing is a card.** Flat facets, each painted once from a ramp of five tones by which way it faces, light upper left
  (`geo.ts`). The same way the figures are painted. No smooth shading, no photo texture.
- **One pixel size.** The world is drawn at the figures' pixels (view3d.ts `fine`).
- **Leaves are sprays of leaves**, toned by the bough and the whole crown (`leaf.ts`). Bark, thatch, stone and straw are drawn stroke by stroke.
- **The ground is four small tiling pictures and a map of what lies where** (`floor.ts`), so its size costs nothing.
- **Grass by the blade**, near you only. It leans in the wind and parts round you. Wheat hides a crouched goblin.
- **Dark and muted.** Greens toward olive, earth toward grey. Bright only where it means something: a lit window, a fire, poppies, blood, red cloth.
- **The camera never turns,** so nothing has a back, and every front faces south or near it.
- Bushes, grass and crops are walked through. Walls, trunks, hedges and houses are not.

## Measured (test browser, no graphics card, laptop size)

| | The North Fields (low) | The drove |
| --- | --- | --- |
| Build on arrival | 3.0 s | 0.5 s |
| Draws a frame | about 490 | about 70 |
| Triangles a frame | 75,000 | 240,000 |

The triangles want watching on a phone: grass and leaves are most of them, and both can be thinned by the quality switch. Not measured on one yet.

## Still to come

Felled trees, blood on the ground, things breaking and burning, rain and night on the new paint, water, insides, the rest of the goblins and townsfolk
(crisp figures), a phone reading.

Claude Opus 5.6
