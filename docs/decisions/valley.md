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
