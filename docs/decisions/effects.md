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

## 2026-12-24: slice 2, everything thrown and shot, and slice 1's weak spots

**In.** Thrown knives (one, and KNIVES' seven), the blowpipe's dart, the crossbow bolt, HEARTSEEKER, the relic javelin, the Ranger's net, VOLLEY, the
mace's light and its far smite, the smoke bomb, flasks, the gall bomb, the lodestone, the Warrior's spear on its chain and the hook, a watch post's bolt;
theirs: stones, pots of oil lit and unlit, nets, torches. STEAM, FLARE and SHATTER. Still two draws in all, and the same two pools.

**Where things are** (`three/effects/`): `flights.ts` the room's bolts in the air and what becomes of each; `shafts.ts` how anything with a point flies
and sticks; `lodged.ts` what is stuck in a body; `bits.ts` loose things on a real arc (sherds, ice, clods, a knife off a shield); `things.ts` and `lumps.ts`
the things themselves, cut on the lathe in `turned.ts`; `thrown.ts` what goblins throw; `nets.ts`, `rain.ts` (VOLLEY), `holy.ts`, `smoke.ts`,
`javelins.ts`, `chains.ts`; `mixes.ts` the strikes; `frame.ts` what every painter is told.

**Calls made**

- A shot is drawn between the room's last two ticks (thirty a second), as bodies are: at 36 tiles a second it jumped more than a tile a frame.
- Where a shot went is worked out, since the room only takes the bolt away: a shield if a `deflect` came from there, else whoever was next on its line,
  else it fizzled. It goes in the body it is drawn in, turns with it for 1.7 s, and drops.
- Anything stuck in a wall sags at the tail: straight in, from behind him, all he saw was the end of it.
- What goblins throw has only the blow in the room, judged as the wind-up ends. So it is held up from early in the wind-up and let go in time to land on that
  moment, as today's squares were. The arm (today's rig, read) comes down a little after the thing has left it: the throw wants a pose of its own.
- Ours mark where they land in a thin ring of dashes; theirs have the red warning already and get only a shadow.
- Smoke is cut lumps, solid behind and holed in front, so a goblin in it stands out. It ducks out of telegraphs, as spikes do.
- A net is over whoever the room has held in it, or flat on the ground: never both. The bundle in the hand is a lump of cord.
- The smite's light is the mace's: thrown up over the spot, there by 0.6 of the room's delay, then the shaft. A perfect one is brighter, not wider: the
  room judges both alike.

**Slice 1's weak spots.** The big fireball has a pillar (flames on the shoulders of flames, about 3.4 tiles) from a burst of about 1 up. The storm tap is twice as
thick, with a second strand from the start. The staff's flame gathers in the fork over his head: the new pose had already mended it.

**Tried and dropped**

- Smoke in rings of tone, dark edge to light heart: agates. Now lit from the upper left, like everything else.
- The bomb's earth as straight spouts: planks. As wedges: right, but only for three drawings.
- The oil's splash as strokes: a bundle of twigs. Now fat drops.
- The loosing star of HEARTSEEKER as big as he is: hid the goblin.
- The smite as one wide shaft of five tones: a plank of wood. Now a narrow one of three and six thin ones about it.
- A net lying on the ground as well as over those in it: three nets from one.

- Smoke in hard-edged lumps: smoke on a bare floor, boulders in the valley. Its dark side is always holed now, and its tones are closer.

**Cost.** Measured on the page in a phone's shape with seven things going at once, my two meshes shown and hidden in turn: 2 draws and about 2,000 triangles. In
facets (standing + ground, the most at any moment): a knife 60, KNIVES 810 as they land, dart 60, bolt 165, HEARTSEEKER 130, javelin 250, a net 140, VOLLEY
1,310 + 110, a smoke 880, a smite 75, a lit pot from hand to fire 935 + 120, the bomb 720, the chained spear 105, the biggest fireball 1,800 (it was 1,440).

**Known gaps**

- A goblin has no throwing pose, so what it holds up is near its hand, not in it.
- The Rogue and the Cleric were looked at with other bodies standing in (theirs are on their own branches): see where a knife, a dart and the light leave them.
- That a friend sees the same is tested on a copy of the room as it would be sent, not with two browsers.
- HEARTSEEKER was stopped by a shield-bearer's board, while its card on screen says it goes through shields. The room was wrong: put right the same day (`Bolt.heart`, sim/board.ts).
- Still old: a glinted bolt's bright line (fxranger.ts), a hurled goblin, what bosses throw, the javelin's blue-green light on the grass (roomlights.ts).
- A dart is hard to pick out at 25 tiles. It flies 9.
- Not measured on a real phone.

**A fault caught on the way:** the drawing's clock for a goblin's throw could reach the end of the wind-up a frame before the room's, and the pot broke twice.
A throw is now kept till its blow is over.
The same early frame put a goblin's net flat on the ground as well as over whoever it caught. A flat net now goes the moment the room says someone is in it.

Claude Opus 5.6
