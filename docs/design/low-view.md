# The low view

Kyle, 2026-12-24: "ya build low camera chase but keep in mind we might have to redo town and maps to support it". From his brief for
another game (LOW-FOLLOW-CAMERA.md), fitted to Relic. On with `?low`, off with `?low=0`, kept for the tab. Today's camera stays the default.

## What it is

The camera sits low behind your own hero with the horizon in frame. It never turns, so north is always up the screen and the stick means what it
always did. It lifts and looks down when you walk back toward it, or when awake foes are at your back. In co-op each player has their own.
The numbers and sums are in `src/client/lowview.ts` (tested), the camera in `three/lowcam3d.ts`. Drawing only: the room is untouched.

| Where | Camera |
| --- | --- |
| Town, and the big lands outside (90 tiles deep or more, no room walls) | Low |
| Jobs, instances, boss rooms, the Deep, insides, the older expedition maps | Today's |
| `?low=all` | Low everywhere, to see what a map would need |

## What it needed

- **Edges:** the outline test took far ground for an edge and drew it black. The step an edge must beat now grows with distance (`post.ts`).
- **Haze** by distance, in the far hills' colour; a fogged land has it close in. It replaces the round fog and the marsh's mist banks here.
- **Sky and hills** for the hour (`three/lowsky3d.ts`), drawn by code in flat bands.
- **Past the edge** the land carries on, its own floor mirrored (`ground.ts`), no kerb.
- **What stands between you and the lens** thins to a dot pattern round your hero (`three/seefade.ts`), never the ground itself.
- **Marks:** near places and the nearest beyond; of the foes the goal is about, the nearest two, small, over their heads, never the one you are aiming at.
- **Friends** off the screen have an icon at the edge toward them, always (`friendmark.ts`): their class's mark, their name's first letters, how far past 15 tiles, red and
  beating when down. It keeps clear of the thumbs, the bars, the cards and the warnings, by the same measuring (`edgewarndraw.ts`).
- **Words** over a body are one at a time, the one that matters most, with one number, sized by how big the body is drawn and gone before they would hide it (`lowwords.ts`).
  Your own are under your feet.
- **Light:** a blow winding up casts none on the ground, a flash falls off in three flat steps, and lamps and spells lift what grows by two of its own tones at the most (`vale/leaflight.ts`).
- **The horizon** is 27.5% down on the upright phone and on a laptop, so what stands on it is whole. The place's name is at the left on a phone, at the right on a laptop, never over the road.
- Small life and chimney smoke only within 24 tiles. Figures past 46 tiles are not drawn.
- **Mouse aim** is the ground under the pointer.

## What the maps want next, in order

1. **Town.** It holds up as it is: every door faces the camera. Wanting: the drop at the south edge (its face is stretched planks up close);
   the narrow lanes behind the forge and the counting house, where the cut-out does a lot of work; something tall on the skyline to steer by.
2. **The North Fields and the High Wood.** Both work. Wanting: landmarks seen from far off that quests can point at; fewer rows of hedge
   straight across the view. (Raised places as they are: Kyle's 2026-11-17 call was flat land with a few, since slopes did not read. In this
   view they might; one hill to try before any more.)
3. **The marsh** (`land=fenroam`): its mist redrawn for this view.
4. **New land** built for it: now its own plan (open-world.md, valley-look.md, valley-map.md), which overtakes 1 to 3.
5. The opening glide, and making it the default, once Kyle has walked it.
