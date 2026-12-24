# The valley: log

## 2026-12-24: the look, first piece (the drove)

- Kyle on the low view over the old maps: the world "feels not appropriately sized", the flat pixel things make it "disjointed", remake everything in
  the new way, keep story beats, redo the maps and the creative.
- Measured: hero 2.2 tiles, a house's wall 2.45, a church 4.1. True sizes in `shared/vale/scale.ts`; a tile is 0.8 m.
- `shared/vale/things.ts` is one list of what stands there, for the room (circles) and the drawing. Runs (walls, hedges) are circles too close to slip through.
- Drawn at the crisp figures' pixels (`fine` in view3d.ts); the old maps are drawn as before. The outline is softer there (`VALE_EDGE`): leaves overlap everywhere.
- Tried and changed: leaves all round a point read as clovers, so sprays hang one way; bare trunks read as blocks, so bark is laid in strips; the old dusk was
  mixed for darker paint, so this has its own.
- The old view (no `low`) and the flat view show it only roughly (stones where things stand). It is a test link, on no board.
- In play: walked, fought two of the pack on the road, no page errors. Builds in 0.5 s against 3.0 for the North Fields. Not measured on a phone.
- Known gaps: no blood on the ground, no felling, no rain; far woods are simple; the goblins' other sorts are still the old bodies.

## 2026-12-24: the look is a yes, and two players in it

- Kyle: "LOVE this look". The drove's look and sizes are the ones to match.
- `scripts/vale-online.cjs` (LAND, NAME): a laptop and a phone gather, set out and are taken onto the land. Same ground, each sees the other, they part (33
  tiles) and fight in different places, and one's hits land for the other. All pass, at the script's 120 ms of lag.
- Found by it: a friend was told only of goblins within 20 tiles, and the low view draws them to 46, so a camp the leader saw was an empty field to a friend.
  In the valley the ring is 50 (client/interest.ts `ringOf`); the old maps keep 20.
- Traffic: about 50 KB/s in to a friend and out of the leader, the same before and after that change. An ordinary job is about 15 (perf-sweep.md). To look at
  before the ground is full size: the largest message is 29 KB. A guess, not checked: the map's own lists going with the whole-room sends.
- Not tried: more than two, real phones, friends further apart than this piece allows.

Claude Opus 5.6

## 2026-12-24: the whole valley, with friends in it, and a crew on it

- Kyle: "this is the style I want, lock it", reach by weapon, an effects builder; then "proper swarms ... complete with checkers", the upright phone first.
- `?land=valley`: 512 by 768, hills for the eye, woods, roads, 15 packs (`shared/vale/valley.ts`, `relief.ts`). Only what is round you is made (`flock.ts`,
  `valeground.ts`). Road walk at a quarter speed processor: 2 ms a step, p99 9 ms, memory flat.
- Reach by weapon, and the hungry's answer to it: `reach.ts`, docs/design/reach.md.
- **Friends.** Three faults found with `LAND=valley node scripts/vale-online.cjs`, all fixed: (1) the old maps' ground clutter was worked out over the whole
  valley and never drawn, half a minute of a frozen page (`scatter.ts`); (2) a friend whose own page had been frozen counted that as the leader gone quiet and
  took the job on from an old save (`coop.ts awake`), and the party's save is now sent as a land is crossed (`saveNow`); (3) the save carried half a megabyte
  of trees (`bigsave.ts packVale`: only what changed, about 17 KB). Two players 591 tiles apart now play in one valley, at 12 KB/s where the drove was 50.
- Goblins' figures are made only within 72 tiles of you, a few a frame (`actors3d.ts`).
- Places are their own files (`shared/vale/place.ts`, `places/`), so many can be laid at once. The crew's rules: docs/design/valley-crew.md.
- The plan for aiming: aiming.md. A list of attacks and abilities for Kyle to pick from: far-and-near.md.
- Full suite: exped, hempen and perfparity.sim failed as on main before; idles failed once under load and passes alone.
- Not tried: a real phone, three or four players.

Claude Opus 5.6
