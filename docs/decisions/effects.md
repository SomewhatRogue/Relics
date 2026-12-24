# Effects: decisions

Spec: docs/design/valley-effects.md. Look: the locked one (docs/design/valley-look.md). Code: `src/client/three/effects/`. On with `?crisp` in any
map the 2.5D view draws; off, nothing of it is made and every old effect is as it was.

## 2026-12-24: slice 1, the kit, the Mage's three elements, the arrow

**The kit.** Every shape is a nest of flat tones, dark edge to white heart, cut from one pool of instanced triangles (`facets.ts`). Two draws in all:
what stands and flies, and what lies on the ground. `kit.ts` cuts ribbons, strokes, shards, stars, patches; `ramps.ts` is the paint; shapes change on
twelves, places move with the frame. Shots and hands come from `actors3d.ts`, strikes from the fight's events through `news.ts`.

**What the Mage really casts** is not what the brief took it for, so what is drawn follows the room:

| | Tap | Hold (wand) |
| --- | --- | --- |
| Fire | a spark (`spark`) | a firebolt that bursts, `burst` round; the staff's fireball is the same, bigger |
| Frost | three icicles (`lance`) | the cold blast: no bolt, a wedge at the event's reach and COLD_BLAST's arc |
| Storm | the stream, on the hero (`h.stream`) | chain lightning, `shock` events goblin to goblin |

A frost or storm spark, and a burst of either, are drawn too if the room ever sends one.

**Calls made**

- A shot leaves the wand's tip and comes in to the room's line over 7 tiles, so from behind him it goes past his shoulder, not behind his hat. The
  room's line and its shadow on the ground are untouched.
- An arrow comes down a little over its range and stands up out of the ground where it lands (feathers high), or he could not see it from behind.
- A goblin archer has no bolt in the room: the shot is judged along its whole line at the end of the wind-up. Nothing flew before. Now its arrow is
  flown down that line over the blow's own `active` time (0.08 s), to the first hero the room's own test covers, or into the ground (`theirs.ts`).
- What is left standing (spikes, low flames) ducks to a fifth of its height inside a telegraph; scorch, rime and shadows lie under telegraphs.
- Thick ice takes the world's dark outline; anything a few pixels thin goes without, or it is all outline.
- The words, sounds, shakes and flashes of light are the old calls.

**Tried and dropped**

- Lightning in strokes of one width: read as bones. Now each stroke is a wedge, so every corner is a break.
- As many corners however it points: one going straight away was a hatch. Corners go by its length on the screen.
- Rime as one pale sheet: a grey floor. Now scabs with a crack through each.
- Scorch as solid black: a hole in the road. Now thin, bitten and streaked.
- Ice in nine thin shards all round: a spider. Now seven thick ones, more up than down.
- A big burst as bigger flames: paper cut-outs. Now it is more of them, none past a man and a half.
- Flames as upright leaves: grass. Now they curl right over at the tip and a lick splits off the back.

**Cost** (facets, counted in node): fire tap 310, firebolt 815, the biggest fireball 1,440, cold blast 350 (900 for the biggest), a jump of lightning
190, a ball in flight 690, an arrow 59. The pools hold 5,000 standing and 1,000 on the ground, so 6,000 is the most there can ever be; four Mages
all bursting in the same twelfth of a second touch it, and what is over is left out for that beat.

**Files outside the folder:** small edits in `three/actors3d.ts`, `three/view3d.ts`, `fxmagic.ts`, `fxmage.ts`, and two the brief did not name,
`fxmagetap.ts` (the tap's motes and trails) and `spellground.ts` (one line: the old stream), since both drew the same things over again.

**Known gaps**

- STEAM, FLARE and SHATTER, a slash's sweep, and the two pixels a stream's tick throws (`fx.ts`) are still squares.
- The staff's lightning strike and ice dome, walls and rings wait for slice 3; a goblin alight is still `fire3d.ts` (slice 5).
- In long grass the scorch, rime and shadows show only between the blades.
- The staff is held head down while it is drawn (`heropose3d.ts`, the charge pose, from before this), so its flame gathers at his waist.
- The biggest fireball's burst is a loose ring of flames; it wants a taller middle.
- A goblin's missed arrow that takes another goblin in its line (sim/enemies.ts `friendly`) is drawn going on past it.
- Not measured on a phone, only looked at in a phone's shape.

**For slice 2 (everything thrown):** `Kit.shard` and `Kit.stroke` make most of a knife or a javelin; `arrow.ts` has the trail, the shadow, the
quiver and the puff ready to share. `Effects.bolt` says which kinds are ours: add the kind there and `makeBolt` stops being asked. A lobbed thing
needs its own height in `path.ts` (today a hand's and an arrow's), from the bolt's `t` and `flight`, and its landing mark on the ground pool.
A goblin's thrown stone is a `shot` with `stone` set, judged like its arrow: `theirs.ts` passes it over, and is the place for it.
Javelins are `room.javelins`, not bolts: hook them where `placeJavelin` is called.

Claude Opus 5.6
