# Crew log: the hungry on open ground (branch crew-foes)

The spear runner, the horn blower and the shield line (docs/design/far-and-near.md, 1 to 3), on the valley's maps only.

## 2026-12-24

- **Measured** (`npx tsx scripts/valefoes.ts`, bots with an average player's reactions, levels 1, 3 and 5, on the real map; nobody fell in any of it).
  - A run lands on a Warrior 9 times in 36 (into his own friends 14, stepped off 13), on a Ranger with a longbow 7 in 36 (dropped first 22), on a Rogue never in 36.
    A bot that knows nothing of it is hit 17 times in 24. A hit is 30 before armor and level: 23, 19 and 16% of a Warrior's health at levels 1, 3 and 5, about 30% of a
    Ranger's at each. On a raised shield, a quarter of that.
  - The horn is answered 12 times in 24 against a Warrior, 1 in 24 against a longbow, never in 24 against a Rogue (he runs him down), 5 in 8 against a shortbow. A
    Warrior who lets it be answered ends about 30% down.
  - The line costs a Warrior 12 to 20% of his health, a Ranger or a Rogue 0 to 9%, and breaks after 10 to 24 s. It is not deadlier to a bot that goes straight at
    it: a Warrior's block and counter, a net and a hound all open it from the front. What it does for sure is waste every arrow from there.

- **Where it is.** Every number in `src/shared/vale/foes.ts`. Rules: `src/sim/spearrun.ts`, `valehorn.ts` (with `valecamp.ts`, the camp that
  comes), `valeline.ts`, plugged in by `openground.ts`. Drawn by `client/three/vale/openfoes3d.ts` over today's figures. Bots:
  `src/sim/bot/valesee.ts`. Measured with `npx tsx scripts/valefoes.ts`, pictures with `node scripts/valefoes-look.cjs`.
- **A part, not a sort.** Four new roles for a pack's list, `runner`, `blower`, `rank`, `rankbow`; each is a sort there already (the lunger,
  a small goblin with a horn, the shield-bearer, the archer) with a part to play. No template has them, so no other map can roll one.
- **The runner's line is his attack.** Each tick it starts where he is, points where he goes and ends where he will stop, so the picture, the bot and
  the hit are one thing. He turns after you till 8.4 tiles off and leads you a little, so running to one side all the while does not beat him; stepping off once the line
  beats (it goes full and flashes) does. About 0.7 s is left then: a good player's time to see it and walk out, however slow the weapon.
- **He begins only from inside an upright phone's picture** (`inPicture`): the edge warnings are another slice, and the camera never turns. (Nor does it look up: on a steep hill to the north he stands behind the bars at the top of
  the screen, so his packs are on level ground, and the blower counts more than 4 tiles above you against a spot.) From the side he
  comes in as an ordinary spear goblin. `warnsOf(e, now)` in `openground.ts` says 'run' or 'horn' for whoever draws the edge marks.
- **His friends get out of his way**, but for one within 2.4 tiles of a hero or held fast. Without that he ran into his own pack nine times in ten.
- **An arrow checks him, a heavy one trips him** (1.2 s down); quick ones only hurt. He has 26 health: one full longbow draw at level 1.
- **The horn blower waits 7 s** before his first try, so whoever goes straight at him from sight of him gets inside his 18 tiles, and there he runs and cannot blow. He is slower than
  the slowest hero. Blown once, he is done and comes in with the rest, hitting at 0.6. He is not the elite Hornblower: that one's rule skips him.
- **A called camp** gets up whole, never dozes on the way, walks a leg at a time round what is there, and is an ordinary pack from 18 tiles off. Nearest within
  75 tiles, never a named one's or a boss's.
- **The horn is heard** (`client/openfoesounds.ts`): the game's Hornblower never had a sound, and nothing past 16 tiles was heard at all. In the valley it is two rising
  notes while it is up and an answer from far off, cut dead by a hit, and it and a runner's hiss as he lowers his spear carry as far as they start from. The old maps are as they were.
- **The line is worked out afresh each tick** from where its shields stand and face; only `line.n` (how many it last closed up at, 0 broken) is kept or sent. One strikes
  at a time, no pack rushes, its archers' arrows pass their own shields. A shield down: even odds they close up or break. Any fire on one breaks it.
- **Where:** runners where the drove's road forks (256, 650), east (386, 604), north (264, 390, two of them); blowers on the mill road (270, 612), east
  (340, 620), north (300, 230); lines north of the mill (280, 542) and west (104, 420). A place laid over one of those spots takes its pack away.

Claude Opus 5.6
