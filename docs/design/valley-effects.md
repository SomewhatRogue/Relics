# Effects in the locked look: magic, shots, thrown things, hits

Kyle, 2026-12-24: "We need a new agent spun up on effects also (how magic looks / throw things look in the game)." Run from the General chat, one
builder, a slice at a time. On with `?crisp`, as the figures are; off, today's effects are untouched.

## What is wrong now

Magic is boxes with a glow, and square sparks painted on a flat layer over the picture. Against the new world they read as stickers: no light, no
shape, no place in the depth. And from behind your hero you cannot tell how far off a flying thing is.

## The rules

1. **Shapes, not glow.** Everything is flat facets in three to five tones, white-hot to dark edge, hard edged, as the crisp blade trail is
   (`crisp/trail.ts`). No soft blobs, no additive haze, no see-through gradients. Smoke may be dithered.
2. **Every element has its own outline,** known in black and white:

| | Shape | Moves | Leaves |
| --- | --- | --- | --- |
| Fire | Tongues, curling, torn at the top | Up, and it eats | Scorch, embers that crawl |
| Frost | Straight shards and needles | Snaps out, then dead still | Rime and standing spikes that crack |
| Storm | Broken lines, forked | There, gone, there again | A burnt fork on the ground, a flicker |
| Holy | A shaft from above, thin rays | Down, and it opens | Motes that rise |
| Poison | Low fat bubbles, drips | Creeps, pops | A wet stain |
| Steel and wood | The thing itself, true size | Straight, spinning if thrown | Itself, stuck in what it hit |

3. **Three beats:** it gathers in the hand, it strikes, something is left. The strike is the shortest and the brightest.
4. **Drawn on twelves.** Shapes change about twelve times a second, like drawn animation, while the thing itself moves smoothly.
5. **You can always tell where it is.** Everything flying has a shadow on the ground right under it. Anything lobbed marks where it will land.
   Yours has a long clean trail so you can follow it out (Kyle, 2026-12-01).
6. **Ours and theirs.** Ours are clean and bright. The hungry's are dirty: soot, bile green, rust.
7. **It lights what it passes** (roomlights.ts already does): grass, walls, faces.
8. **A telegraph is never hidden** by an effect, and a hit on you always shows.
9. **The room decides.** Size, timing and place come from the room's own numbers. Cosmetic rolls may use Math.random.
10. **Cheap:** instanced, one draw a paint, about eight draws and 6,000 triangles at the worst; nothing made per frame.

## Slices

1. **The kit, the Mage's three elements, the arrow.** Cast, flight, strike and what is left, for the quick cast and the held one.
2. **Everything thrown or shot:** javelin, knives, crossbow bolt, darts, flasks, bombs, nets, a thrown goblin.
3. **Spells on the ground:** walls of fire, ice, storms, domes, traps; the Cleric's smite and healing.
4. **Hits:** steel on flesh, on armour, on a shield; blood, dust, splinters; crits and parries.
5. **Fires and smoke** in the world: torches, campfires, burning things, chimneys.
6. **Theirs:** goblin archers, sappers, hexers; then the bosses'.

Claude Opus 5.6
