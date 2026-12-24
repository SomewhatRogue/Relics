# Barrowby (the crew's first wave)

Files: `src/shared/vale/places/barrowby.ts` (what is there), `barrowbyplans.ts` (house blocks, one table for drawing and walking into);
`src/client/three/vale/places/barrowby.ts` (the makers), `barrowbykit.ts` (walls, roofs, doors), `barrowbychurch.ts`, `barrowbyhouses.ts`,
`barrowbybits.ts`; `tests/barrowby.test.ts`. `build.ts` only exports `courses`, `thatch` and `wheel` now.

- **The question the place asks:** every house is shut from the inside, and the church is nailed up from the outside. A chair stands on the rise to
  the south, facing the tower. One cellar door shows a thread of light.
- **Its own road from the south** (384, 733) to the crossroads: the tower is dead ahead for 120 tiles, over a rise 8 high at y 688, then hedges, then open
  fields, then the carts. The valley's old road only came at it sideways, which an upright phone never sees.
- **Two rows of tall things with an open band between** (y 559 to 584), because the camera sits 16 tiles south: a row further back would hide whoever
  fights behind it. The church is shut off at its back by hedges for the same reason.
- **The tower is 26.6 to the point of its cap, its bell opening at 11.6 to 16.6**, lower than a real one, so the bell is in the picture from the street.
- **The bell, the rope and the church are three things** (`barrowby.bell`, `.rope`, `.church`), so the bell's own fight can swing one and drop the other.
  The rope goes from the bell to a capstan on the green (`CAPSTAN`); nobody is shown in it (lead, 2026-12-24: its ringer is never shown or named).
- **The green** is `GREEN` (18 by 17.5): the street from the south, a lane from the west, a lane from the east; the lychgate and a broken wall go on to
  the church door. A cross, a capstan, a fire and a trough to fight round.
- **Small things are drawn a neighbourhood at a time** (`SETS`, six meshes): one by one they were some sixty more draws.
- **Packs ring their work** and every ring is clear all the way round: `pack()` turns a pack by its number, which moves when another place is laid.
- **Measured** (test browser, the phone builder's lens): the place adds 6 to 18 draws and up to 81,000 triangles to a phone picture; its fifteen goblins add up
  to 135 draws more when most are in sight. A level 1 Warrior bot clears it in 64 to 75 seconds, six runs in six, at most five on it at once.
- **Where the lens stops it:** with today's upright lens the tower's top is behind the bars from y 670 in (not looked at further out) and the bell goes under them from about y 612. With
  the phone builder's (facecd96) the whole tower is clear from y 715 to 610 and the bell to about y 570. On a laptop the cap is cut off from about y 670 on, the
  bell from about y 625.

Claude Opus 5.6
