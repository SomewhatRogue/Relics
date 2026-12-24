# Crew log: the hungry on open ground (branch crew-foes)

The spear runner, the horn blower and the shield line (docs/design/far-and-near.md, 1 to 3), on the valley's maps only.

## 2026-12-24

- **Where it is.** Every number in `src/shared/vale/foes.ts`. Rules: `src/sim/spearrun.ts`, `valehorn.ts` (with `valecamp.ts`, the camp that
  comes), `valeline.ts`, plugged in by `openground.ts`. Drawn by `client/three/vale/openfoes3d.ts` over today's figures. Bots:
  `src/sim/bot/valesee.ts`. Measured with `npx tsx scripts/valefoes.ts`, pictures with `node scripts/valefoes-look.cjs`.
- **A part, not a sort.** Four new roles for a pack's list, `runner`, `blower`, `rank`, `rankbow`; each is a sort there already (the lunger,
  a small goblin with a horn, the shield-bearer, the archer) with a part to play. No template has them, so no other map can roll one.
- **The runner's line is his attack.** Each tick it starts where he is, points where he goes and ends where he will stop, so the picture, the bot and
  the hit are one thing. He turns after you till 8.4 tiles off and leads you a little, so running to one side all the while does not beat him; stepping off once the line
  beats (it goes full and flashes) does. About 0.7 s is left then: a good player's time to see it and walk out, however slow the weapon.
- **He begins only from inside an upright phone's picture** (`inPicture`): the edge warnings are another slice, and the camera never turns. From the side he
  comes in as an ordinary spear goblin. `warnsOf(e, now)` in `openground.ts` says 'run' or 'horn' for whoever draws the edge marks.
- **His friends get out of his way**, but for one within 2.4 tiles of a hero or held fast. Without that he ran into his own pack nine times in ten.
- **An arrow checks him, a heavy one trips him** (1.2 s down); quick ones only hurt. He has 26 health: one full longbow draw at level 1.
- **The horn blower waits 7 s** before his first try, so whoever goes straight at him from sight of him gets inside his 18 tiles, and there he runs and cannot blow. He is slower than
  the slowest hero. Blown once, he is done and comes in with the rest, hitting at 0.6. He is not the elite Hornblower: that one's rule skips him.
- **A called camp** gets up whole, never dozes on the way, walks a leg at a time round what is there, and is an ordinary pack from 18 tiles off. Nearest within
  75 tiles, never a named one's or a boss's.
- **The line is worked out afresh each tick** from where its shields stand and face; only `line.n` (how many it last closed up at, 0 broken) is kept or sent. One strikes
  at a time, no pack rushes, its archers' arrows pass their own shields. A shield down: even odds they close up or break. Any fire on one breaks it.
- **Where:** runners under the mill (250, 592), so he comes at you down the hill, east (386, 604), north (264, 390, two of them); blowers on the mill road (270, 612), east
  (340, 620), north (300, 230); lines north of the mill (280, 542) and west (104, 420). A place laid over one of those spots takes its pack away.

Claude Opus 5.6
